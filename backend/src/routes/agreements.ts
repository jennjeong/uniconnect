import { randomUUID } from "node:crypto"
import { type Request } from "express"

import {
  campaignGroups,
  acceptedProposal,
  acceptedProposalsOf,
  type AcceptedProposal,
  agreementFor,
  agreementItemLimit,
  agreementShare,
  rotateCampaignGroupPin,
  rotateVenuePin,
  confirmAgreement,
  agreementView,
  cancelSponsorship,
  defaultItems,
  promoOf,
  eventOver,
  sideIn,
  sponsoredEvent,
} from "../lib/agreements.js"
import { applyTemplate, parseTemplateKinds, templatesView } from "../lib/contractTemplates.js"
import { todayInKorea } from "../lib/dates.js"
import { parseValue } from "../lib/fees.js"
import { rewardReferrals, tellReferrers } from "../lib/referrals.js"
import { HttpError } from "../lib/errors.js"
import { ensureMeasurement } from "../lib/measurements.js"
import { methodsOf, parseMethods } from "../lib/methods.js"
import { notify } from "../lib/notices.js"
import { cashChanged, parseDueDate, payoutView } from "../lib/payouts.js"
import { forgetPhotos, parsePhoto, photoName, photoType, photos } from "../lib/photos.js"
import { isDemoAccount } from "../lib/reviews.js"
import { createRateLimit, senderKey } from "../lib/rateLimit.js"
import { fetchViews, parsePostUrl, postKey, postLimits } from "../lib/snsPosts.js"
import { carriers, text } from "../lib/validation.js"
import { requireAccount } from "../middleware/session.js"
import { getDatabase, saveDatabase } from "../store.js"
import type { AgreementItem, Database, SnsPost } from "../types.js"
import { retrying, writeRouter } from "../middleware/retrying.js"

export const agreementsRouter = writeRouter()

// 계약서 하나가 담을 수 있는 양이다.
export const agreementLimits = { items: agreementItemLimit, links: 5, photos: 3, shipments: 10 }

// 증빙 링크는 http나 https 주소만 받는다.
function parseLinks(value: unknown) {
  if (!Array.isArray(value)) throw new HttpError(400, "링크 목록을 다시 확인해 주세요.")
  const links = value.map(text).filter(Boolean)
  if (links.length > agreementLimits.links) throw new HttpError(400, "링크는 5개까지 붙일 수 있어요.")
  return links.map((link) => {
    try {
      const url = new URL(link)
      if ((url.protocol === "http:" || url.protocol === "https:") && link.length <= 300) return url.href
    } catch {
      // 주소가 아니므로 아래에서 답한다.
    }
    throw new HttpError(400, "링크는 http:// 또는 https://로 시작하는 주소로 적어 주세요.")
  })
}

// 주소가 가리키는 수락된 제안을 두 쪽 중 한쪽만의 입장에서 가져온다.
function opened(req: Request) {
  const account = requireAccount(req)
  const database = getDatabase()
  const proposal = acceptedProposal(database, String(req.params.id))
  const side = proposal && sideIn(proposal, account)
  if (!proposal || !side) throw new HttpError(404, "임시 전자 계약서를 찾을 수 없어요.")
  return { account, database, proposal, side }
}

// 바꾸기 위한 같은 조회다. 취소된 협찬은 기록일 뿐이다.
function openedToChange(req: Request) {
  const opening = opened(req)
  if (opening.proposal.canceled) throw new HttpError(409, "취소된 협찬은 고칠 수 없어요.")
  return opening
}

// 이미 연 계약서의 항목 하나다. 그 항목이 속한 쪽만 완료로 표시하거나
// 증빙한다.
function ownItem(database: Database, proposal: AcceptedProposal, itemId: unknown, side: AgreementItem["side"]) {
  const agreement = database.agreements.find((entry) => entry.id === proposal.id)
  const item = agreement?.items.find((entry) => entry.id === String(itemId))
  if (!agreement || !item) throw new HttpError(404, "약속한 일을 찾을 수 없어요.")
  if (item.side !== side) throw new HttpError(403, "상대가 할 일은 상대만 표시할 수 있어요.")
  return { agreement, item }
}

// 계약서의 SNS 게시물과 그것을 다룰 권한. 학생단체가 올리고 브랜드가 확인하며,
// 공용 데모 계정은 어느 쪽도 할 수 없다.
function ownPost(
  { account, database, proposal, side }: ReturnType<typeof opened>,
  postId: unknown,
  actor: AgreementItem["side"],
) {
  if (isDemoAccount(database, account)) throw new HttpError(403, "데모 계정은 SNS 게시물을 다룰 수 없어요.")
  if (side !== actor) {
    throw new HttpError(403, actor === "group" ? "게시물은 학생단체가 올려요." : "게시물은 브랜드가 확인해요.")
  }
  const agreement = database.agreements.find((entry) => entry.id === proposal.id)
  const post = agreement?.snsPosts?.find((entry) => entry.id === String(postId))
  if (!agreement || !post) throw new HttpError(404, "게시물을 찾을 수 없어요.")
  return { agreement, post }
}

function parsePost(body: unknown) {
  const input = (body ?? {}) as { url?: unknown; reach?: unknown }
  const reach = Number(input.reach)
  if (!Number.isInteger(reach) || reach < 0 || reach > postLimits.reach) {
    throw new HttpError(400, "도달 수를 0 이상의 숫자로 적어 주세요.")
  }
  return { url: parsePostUrl(input.url), reach }
}

// 같은 게시물이 이미 있으면 막는다. 추적 값만 다른 주소도 같은 게시물이다.
function assertNewPost(posts: SnsPost[], url: string, except?: SnsPost) {
  const key = postKey(url)
  if (posts.some((post) => post.id !== except?.id && postKey(post.url) === key)) {
    throw new HttpError(409, "이미 올린 게시물이에요.")
  }
}

// 게시물을 올리거나 고칠 때마다 유튜브 조회수를 읽는다. 지우고 다시 올리기를
// 되풀이해 API 할당량을 다 쓰지 못하게 계정별로 센다.
const postsPerHour = createRateLimit({
  label: "계약 이행 게시물 수정",
  limit: 30,
  windowMs: 60 * 60 * 1000,
  message: "게시물을 너무 자주 고쳤어요. 1시간 뒤에 다시 해 주세요.",
})

// 확인된 게시물의 캡처가 바뀌면 브랜드가 본 것과 달라지므로 다시 확인받는다.
function reopenPost(post: SnsPost) {
  const confirmed = post.status === "confirmed"
  if (confirmed) post.status = "pending"
  return confirmed
}

// 게시물 소식을 상대에게 알린다. 메일이 설정되면 메일로 간다.
function tellAboutPost(
  { account, proposal, side }: ReturnType<typeof opened>,
  subject: string,
  line: string,
) {
  void notify(
    side === "group" ? proposal.brand.account : proposal.group.account,
    "sponsorships",
    subject,
    [`${account.name}에서 '${proposal.eventName}' ${line}`],
    `/agreements/${encodeURIComponent(proposal.id)}`,
  )
}

// 계정의 수락된 제안과 계약서가 어디까지 왔는지를 보여 준다. 확정 여부, 끝난
// 항목, 지금까지의 증빙을 담는다.
agreementsRouter.get("/", (req, res) => {
  const account = requireAccount(req)
  const database = getDatabase()
  const agreements = acceptedProposalsOf(database, account).map((proposal) => {
    const side = sideIn(proposal, account)!
    const stored = database.agreements.find((agreement) => agreement.id === proposal.id)
    const items = stored?.items ?? defaultItems(proposal, promoOf(database, proposal))
    return {
      id: proposal.id,
      side,
      partner: side === "group" ? proposal.brand.name : proposal.group.name,
      eventName: proposal.eventName,
      eventDate: proposal.eventDate,
      ...(proposal.canceled ? { canceled: true } : {}),
      confirmed: stored?.confirmed ?? {},
      done: items.filter((item) => item.doneAt).length,
      total: items.length,
      proof: items.reduce((sum, item) => sum + item.links.length + item.photos.length, 0),
      ...(stored?.payout ? { payout: payoutView(stored) } : {}),
    }
  })
  res.json({ agreements })
})

// 협찬 형태별 표준 계약 템플릿(#333)이다. 문구는 법률 검토 전의 초안이다(draft).
agreementsRouter.get("/templates", (req, res) => {
  requireAccount(req)
  res.json(templatesView())
})

// 처음 열 때 계약서와 측정을 만들어 저장하므로, 다른 복사본의 쓰기에 밀리면 쓰기 요청처럼
// 최신 데이터에서 다시 한다.
agreementsRouter.get("/:id", retrying(async (req, res) => {
  const { database, proposal, side } = opened(req)
  const { agreement, created } = agreementFor(database, proposal)
  // 행사의 목표가 여기 보이므로, 행사를 열 때처럼 측정을 처음에 만든다.
  const sponsored = sponsoredEvent(database, proposal)
  const measured = sponsored ? ensureMeasurement(database, sponsored.owner.id, sponsored.event).created : false
  if (created || measured) await saveDatabase()
  res.json({ agreement: agreementView(database, agreement, proposal, side) })
}))

// 양쪽이 각자 할 일을 쓴다. 유지한 항목은 증빙도 유지하고, 어떤 변경이든
// 양쪽이 다시 확정하게 한다.
agreementsRouter.put("/:id/items", async (req, res) => {
  const { account, database, proposal, side } = openedToChange(req)
  const input = req.body?.items
  if (!Array.isArray(input) || input.length === 0 || input.length > agreementLimits.items) {
    throw new HttpError(400, "약속할 일을 1개부터 12개까지 적어 주세요.")
  }
  const written = input.map((raw) => {
    const itemSide = raw?.side
    const label = text(raw?.label)
    if (itemSide !== "group" && itemSide !== "brand") throw new HttpError(400, "누가 할 일인지 골라 주세요.")
    if (!label) throw new HttpError(400, "할 일을 적어 주세요.")
    if (label.length > 80) throw new HttpError(400, "할 일은 80자 이하로 적어 주세요.")
    return { id: String(raw?.id ?? ""), side: itemSide as AgreementItem["side"], label }
  })
  // 있던 할 일은 한 번만 적을 수 있다. 같은 id를 두 번 보내면 아래 검사는 첫 번째만 보고,
  // 두 번째가 그 일의 완료와 증빙을 가진 채 다른 쪽으로 옮겨진다.
  const ids = written.map((entry) => entry.id).filter(Boolean)
  if (new Set(ids).size !== ids.length) throw new HttpError(400, "같은 할 일이 두 번 들어 있어요.")
  const { agreement } = agreementFor(database, proposal)
  const terms = (list: Pick<AgreementItem, "id" | "side" | "label">[]) =>
    JSON.stringify(list.map(({ id, side: who, label }) => [id, who, label]))
  // 고치기 시작할 때 본 목록(before)이 지금과 다르면, 그사이 상대가 고친 것을 덮어쓰지 않고
  // 409로 돌려보낸다. 화면은 계약서를 다시 불러 바뀐 내용 위에서 고치게 한다.
  const before = req.body?.before
  if (Array.isArray(before)) {
    const seen = before.map((raw) => ({ id: String(raw?.id ?? ""), side: raw?.side, label: text(raw?.label) }))
    if (terms(seen) !== terms(agreement.items)) throw new HttpError(409, "그사이 상대가 할 일을 고쳤어요. 바뀐 내용을 불러왔으니 보고 다시 고쳐 주세요.")
  }
  // 상대의 할 일은 상대 것이다. 지우거나 내 쪽으로 옮길 수 없고, 상대가 끝냈거나
  // 증빙을 붙인 뒤에는 문구도 그대로다. 내 할 일도 끝냈거나 증빙이 있으면 할
  // 사람을 바꾸지 않는다(그 완료와 증빙이 상대 것으로 넘어가지 않게).
  const started = (item: AgreementItem) => Boolean(item.doneAt) || item.links.length > 0 || item.photos.length > 0
  for (const item of agreement.items) {
    const next = written.find((entry) => entry.id === item.id)
    if (item.side !== side) {
      if (!next) throw new HttpError(403, "상대가 할 일은 상대만 지울 수 있어요.")
      if (next.side !== item.side) throw new HttpError(403, "상대가 할 일을 다른 쪽으로 옮길 수 없어요.")
      if (started(item) && next.label !== item.label) {
        throw new HttpError(403, "상대가 끝냈거나 증빙을 붙인 일은 고칠 수 없어요.")
      }
    } else if (next && started(item) && next.side !== item.side) {
      throw new HttpError(403, "끝냈거나 증빙을 붙인 일은 할 사람을 바꿀 수 없어요.")
    }
  }
  const items = written.map(({ id, side: itemSide, label }): AgreementItem => {
    const kept = agreement.items.find((item) => item.id === id)
    return kept ? { ...kept, side: itemSide, label } : { id: randomUUID(), side: itemSide, label, links: [], photos: [] }
  })
  const removed = agreement.items.filter((item) => !items.some((next) => next.id === item.id))
  const changed = terms(items) !== terms(agreement.items)
  agreement.items = items
  if (changed) {
    agreement.confirmed = {}
    agreement.updatedAt = new Date().toISOString()
  }
  await saveDatabase()
  await forgetPhotos(agreement.id, removed.flatMap((item) => item.photos))
  if (changed) {
    void notify(
      side === "group" ? proposal.brand.account : proposal.group.account,
      "sponsorships",
      "임시 전자 계약서가 바뀌었어요",
      [`${account.name}에서 '${proposal.eventName}' 임시 전자 계약서를 고쳤어요. 바뀐 내용을 보고 다시 확인해 주세요.`],
      `/agreements/${encodeURIComponent(agreement.id)}`,
    )
  }
  res.json({ agreement: agreementView(database, agreement, proposal, side) })
})

// 어느 쪽이든 협찬 형태를 골라 표준 조항을 붙인다(#333). 조항은 고른 형태의 것으로
// 바뀌고, 형태의 기본 할 일 중 없는 것이 더해진다. 비우면 조항을 뗀다. 할 일처럼 바뀌면
// 양쪽이 다시 확인한다.
agreementsRouter.put("/:id/template", async (req, res) => {
  const { account, database, proposal, side } = openedToChange(req)
  const kinds = parseTemplateKinds(req.body?.kinds)
  const { agreement } = agreementFor(database, proposal)
  const changed = applyTemplate(agreement, kinds, agreementLimits.items)
  if (changed) {
    agreement.confirmed = {}
    agreement.updatedAt = new Date().toISOString()
  }
  await saveDatabase()
  if (changed) {
    void notify(
      side === "group" ? proposal.brand.account : proposal.group.account,
      "sponsorships",
      "임시 전자 계약서가 바뀌었어요",
      [`${account.name}에서 '${proposal.eventName}' 임시 전자 계약서의 조항을 바꿨어요. 바뀐 내용을 보고 다시 확인해 주세요.`],
      `/agreements/${encodeURIComponent(agreement.id)}`,
    )
  }
  res.json({ agreement: agreementView(database, agreement, proposal, side) })
})

// 양쪽 중 어느 쪽이든 행사가 시작되기 전까지 협찬을 행사에서 어떻게 확인할지
// (협찬 확인 방식)와 각 방법을 어느 쪽이 확인할지(한쪽 또는 양쪽)를 정한다
// (lib/methods.ts). 항목처럼 바꾸면 양쪽이 다시 확정해야 하고, 방법은 양쪽이
// 확정한 뒤에 센다.
agreementsRouter.put("/:id/methods", async (req, res) => {
  const { account, database, proposal, side } = openedToChange(req)
  const methods = parseMethods(req.body?.methods)
  const sponsored = sponsoredEvent(database, proposal)
  if (sponsored) ensureMeasurement(database, sponsored.owner.id, sponsored.event)
  const share = agreementShare(database, proposal)
  if (!share) throw new HttpError(409, "행사가 정해진 협찬만 협찬 확인 방식을 정할 수 있어요.")
  if (share.event.date <= todayInKorea()) throw new HttpError(409, "행사가 시작돼 협찬 확인 방식을 더 바꿀 수 없어요.")
  // 브랜드 캠페인의 확인 방식은 캠페인 하나에 하나라, 함께하는 단체 모두에게 걸린다.
  // 여러 단체가 함께하면 한 단체가 바꾸지 못하고(단체 PIN과 같다), 브랜드가 바꾸면
  // 모든 단체의 계약서 확인을 풀어 다시 확인하게 한다.
  const together = share.sponsor ? [] : campaignGroups(database, proposal)
  if (side === "group" && together.length > 1) {
    throw new HttpError(409, "여러 단체가 함께하는 캠페인의 확인 방식은 브랜드가 정해요.")
  }
  const { agreement } = agreementFor(database, proposal)
  const changed = JSON.stringify(methods) !== JSON.stringify(methodsOf(share.measurement, share.sponsor))
  if (share.sponsor) share.sponsor.methods = methods
  else share.measurement.methods = methods
  const affected = together.length > 1 ? together.map((item) => ({ proposal: item, agreement: agreementFor(database, item).agreement })) : [{ proposal, agreement }]
  if (changed) {
    for (const item of affected) {
      item.agreement.confirmed = {}
      item.agreement.updatedAt = new Date().toISOString()
    }
  }
  await saveDatabase()
  if (changed) {
    for (const item of affected) {
      void notify(
        side === "group" ? item.proposal.brand.account : item.proposal.group.account,
        "sponsorships",
        "임시 전자 계약서가 바뀌었어요",
        [`${account.name}에서 '${item.proposal.eventName}' 협찬의 협찬 확인 방식을 바꿨어요. 바뀐 내용을 보고 다시 확인해 주세요.`],
        `/agreements/${encodeURIComponent(item.agreement.id)}`,
      )
    }
  }
  res.json({ agreement: agreementView(database, agreement, proposal, side) })
})

// 협찬의 가치로 현금과 현물을 말하며, 행사가 시작되기 전까지 어느 쪽이든 쓸
// 수 있다. 바꾸면 양쪽이 다시 확정해야 하고, 가치가 오르면 수수료의 차액을
// 더 내야 한다.
agreementsRouter.put("/:id/value", async (req, res) => {
  const { account, database, proposal, side } = openedToChange(req)
  const value = parseValue(req.body?.value)
  if (eventOver(database, proposal)) throw new HttpError(409, "끝난 행사의 협찬액은 바꿀 수 없어요.")
  const { agreement } = agreementFor(database, proposal)
  const changed = JSON.stringify(value) !== JSON.stringify(agreement.value ?? null)
  // 표시는 그 금액에 대한 양쪽의 기록이라, 금액을 바꿔 상대의 표시를 지우지 못하게 한다.
  if (value.cash !== agreement.value?.cash && (agreement.payout?.paidAt || agreement.payout?.receivedAt)) {
    throw new HttpError(409, "지급이나 수령을 표시한 뒤에는 현금 협찬액을 바꿀 수 없어요. 표시를 거둔 뒤 바꿔 주세요.")
  }
  if (value.cash !== agreement.value?.cash) cashChanged(agreement, value.cash)
  agreement.value = value
  if (changed) {
    agreement.confirmed = {}
    agreement.updatedAt = new Date().toISOString()
  }
  await saveDatabase()
  if (changed) {
    void notify(
      side === "group" ? proposal.brand.account : proposal.group.account,
      "sponsorships",
      "임시 전자 계약서가 바뀌었어요",
      [`${account.name}에서 '${proposal.eventName}' 협찬의 협찬액을 바꿨어요. 바뀐 내용을 보고 다시 확인해 주세요.`],
      `/agreements/${encodeURIComponent(agreement.id)}`,
    )
  }
  res.json({ agreement: agreementView(database, agreement, proposal, side) })
})

// 플랫폼 밖에서 오가는 현금 협찬금의 기록이다(lib/payouts.ts). 공용 데모 계정은 쓰지
// 못한다. 회원인 상대에게 메일이 가고, 모두가 같은 계약서를 쓴다.
function openedForPayout(req: Request, actor?: AgreementItem["side"]) {
  const opening = openedToChange(req)
  const { account, database, proposal, side } = opening
  if (isDemoAccount(database, account)) throw new HttpError(403, "데모 계정은 지급을 기록할 수 없어요.")
  if (actor && side !== actor) {
    throw new HttpError(403, actor === "brand" ? "지급은 브랜드가 표시해요." : "수령은 학생단체가 표시해요.")
  }
  const { agreement } = agreementFor(database, proposal)
  if (!agreement.value?.cash) throw new HttpError(409, "현금 협찬액을 먼저 적어 주세요.")
  return { ...opening, agreement }
}

const agreementPath = (id: string) => `/agreements/${encodeURIComponent(id)}`

// 지급 예정일을 정하거나 지운다(`null`). 계약 내용이므로 바꾸면 양쪽이 다시 확인한다.
agreementsRouter.put("/:id/payout", async (req, res) => {
  const { account, agreement, database, proposal, side } = openedForPayout(req)
  const dueDate = parseDueDate(req.body?.dueDate)
  const payout = agreement.payout
  if (payout?.paidAt || payout?.receivedAt) throw new HttpError(409, "지급을 표시한 뒤에는 예정일을 바꿀 수 없어요.")
  if (dueDate !== payout?.dueDate) {
    if (dueDate && dueDate < todayInKorea()) throw new HttpError(400, "지급 예정일은 오늘이나 그 뒤로 적어 주세요.")
    if (dueDate) agreement.payout = { dueDate }
    else delete agreement.payout
    agreement.confirmed = {}
    agreement.updatedAt = new Date().toISOString()
    await saveDatabase()
    void notify(
      side === "group" ? proposal.brand.account : proposal.group.account,
      "sponsorships",
      "임시 전자 계약서가 바뀌었어요",
      [`${account.name}에서 '${proposal.eventName}' 협찬금의 지급 예정일을 바꿨어요. 바뀐 내용을 보고 다시 확인해 주세요.`],
      agreementPath(agreement.id),
    )
  }
  res.json({ agreement: agreementView(database, agreement, proposal, side) })
})

// 브랜드가 협찬금을 보냈다고 표시하면 단체가 알림을 받는다. 다시 눌러도 그대로다.
agreementsRouter.post("/:id/payout/paid", async (req, res) => {
  const { account, agreement, database, proposal, side } = openedForPayout(req, "brand")
  if (!agreement.payout?.paidAt) {
    const paidAmount = agreement.value!.cash
    agreement.payout = { ...agreement.payout, paidAt: new Date().toISOString(), paidAmount }
    agreement.updatedAt = agreement.payout.paidAt!
    await saveDatabase()
    void notify(
      proposal.group.account,
      "sponsorships",
      "협찬금을 보냈다고 표시했어요",
      [`${account.name}에서 '${proposal.eventName}' 협찬금 ${paidAmount.toLocaleString("ko-KR")}원을 보냈다고 표시했어요. 받았다면 수령을 표시해 주세요.`],
      agreementPath(agreement.id),
    )
  }
  res.json({ agreement: agreementView(database, agreement, proposal, side) })
})

// 잘못 누른 지급 표시를 거둔다. 단체가 받았다고 한 뒤에는 거둘 수 없다.
agreementsRouter.delete("/:id/payout/paid", async (req, res) => {
  const { agreement, database, proposal, side } = openedForPayout(req, "brand")
  if (agreement.payout?.receivedAt) throw new HttpError(409, "단체가 수령을 표시해서 거둘 수 없어요.")
  if (agreement.payout) {
    delete agreement.payout.paidAt
    delete agreement.payout.paidAmount
    if (!agreement.payout.dueDate) delete agreement.payout
    await saveDatabase()
  }
  res.json({ agreement: agreementView(database, agreement, proposal, side) })
})

// 단체가 협찬금을 받았다고 표시하면 브랜드가 알림을 받는다. 브랜드가 표시하지 않았어도
// 돈이 들어왔다면 표시할 수 있다.
agreementsRouter.post("/:id/payout/received", async (req, res) => {
  const { account, agreement, database, proposal, side } = openedForPayout(req, "group")
  if (!agreement.payout?.receivedAt) {
    agreement.payout = { ...agreement.payout, receivedAt: new Date().toISOString() }
    agreement.updatedAt = agreement.payout.receivedAt!
    await saveDatabase()
    void notify(
      proposal.brand.account,
      "sponsorships",
      "협찬금을 받았다고 표시했어요",
      [`${account.name}에서 '${proposal.eventName}' 협찬금을 받았다고 표시했어요.`],
      agreementPath(agreement.id),
    )
  }
  res.json({ agreement: agreementView(database, agreement, proposal, side) })
})

// 잘못 누른 수령 표시를 거둔다.
agreementsRouter.delete("/:id/payout/received", async (req, res) => {
  const { agreement, database, proposal, side } = openedForPayout(req, "group")
  if (agreement.payout) {
    delete agreement.payout.receivedAt
    if (!agreement.payout.dueDate && !agreement.payout.paidAt) delete agreement.payout
    await saveDatabase()
  }
  res.json({ agreement: agreementView(database, agreement, proposal, side) })
})

// 한쪽이 보낸 소포(택배사와 운송장 번호)를 적으면 상대편이 알림을 받는다.
// 보낸 소포는 합의한 내용을 바꾸지 않으므로 확정은 그대로 남는다.
agreementsRouter.post("/:id/shipments", async (req, res) => {
  const { account, database, proposal, side } = openedToChange(req)
  const carrier = text(req.body?.carrier)
  const number = text(req.body?.number).replace(/[\s-]/g, "")
  const note = text(req.body?.note).slice(0, 60)
  if (!(carriers as readonly string[]).includes(carrier)) throw new HttpError(400, "택배사를 목록에서 골라 주세요.")
  if (!/^[A-Za-z0-9]{6,20}$/.test(number)) throw new HttpError(400, "운송장 번호는 숫자나 영문 6~20자로 적어 주세요.")
  const { agreement } = agreementFor(database, proposal)
  const shipments = (agreement.shipments ??= [])
  if (shipments.length >= agreementLimits.shipments) throw new HttpError(400, "배송은 10건까지 남길 수 있어요.")
  shipments.push({ id: randomUUID(), side, carrier, number, ...(note ? { note } : {}), addedAt: new Date().toISOString() })
  await saveDatabase()
  void notify(
    side === "group" ? proposal.brand.account : proposal.group.account,
    "sponsorships",
    "협찬 물품을 보냈어요",
    [`${account.name}에서 '${proposal.eventName}' 협찬 물품을 ${carrier}로 보냈어요. 운송장 번호는 ${number}예요.`],
    `/agreements/${encodeURIComponent(agreement.id)}`,
  )
  res.status(201).json({ agreement: agreementView(database, agreement, proposal, side) })
})

// 소포를 적은 쪽이 그것을 뺀다(예를 들어 번호가 틀렸을 때).
agreementsRouter.delete("/:id/shipments/:shipmentId", async (req, res) => {
  const { database, proposal, side } = openedToChange(req)
  const { agreement } = agreementFor(database, proposal)
  const shipment = agreement.shipments?.find((item) => item.id === String(req.params.shipmentId))
  if (!shipment) throw new HttpError(404, "배송을 찾을 수 없어요.")
  if (shipment.side !== side) throw new HttpError(403, "상대가 남긴 배송은 상대만 지울 수 있어요.")
  agreement.shipments = agreement.shipments!.filter((item) => item !== shipment)
  if (agreement.shipments.length === 0) delete agreement.shipments
  await saveDatabase()
  res.json({ agreement: agreementView(database, agreement, proposal, side) })
})

// 한쪽이 지금 상태의 항목, 방법, 가치를 확정하면 상대편이 알림을 받는다.
// 브랜드는 아직 내야 하는 수수료(lib/fees.ts)를 내는 것으로 확정하며, 내고
// 나면 확정된 것으로 본다. 낼 것이 없으면 여기서 확정한다.
agreementsRouter.post("/:id/confirm", async (req, res) => {
  const { account, database, proposal, side } = openedToChange(req)
  const { agreement } = agreementFor(database, proposal)
  // 화면에서 본 예상 인원을 함께 받는다. 그사이 바뀌었으면 다시 보게 한다.
  const audience = agreementShare(database, proposal)?.measurement.goals.expectedAudience
  if (req.body?.audience !== undefined && req.body.audience !== audience) {
    throw new HttpError(409, "행사 목표가 바뀌었어요. 화면을 새로 고쳐 다시 확인해 주세요.")
  }
  const both = confirmAgreement(database, agreement, proposal, side)
  // 각 측의 첫 확정 협찬은 초대한 사람에게 보상이 된다(친구 초대).
  const rewarded = both ? rewardReferrals(database, { agreement, proposal }) : []
  await saveDatabase()
  tellReferrers(rewarded)
  void notify(
    side === "group" ? proposal.brand.account : proposal.group.account,
    "sponsorships",
    both ? "임시 전자 계약서를 양쪽 모두 확인했어요" : "임시 전자 계약서를 확인해 주세요",
    [`${account.name}에서 '${proposal.eventName}' 임시 전자 계약서를 확인했어요.`],
    `/agreements/${encodeURIComponent(agreement.id)}`,
  )
  res.json({ agreement: agreementView(database, agreement, proposal, side) })
})

// 협찬을 취소하려면 양쪽이 필요하다. 한쪽이 이유를 말하며 행사가 끝나기
// 전까지 요청하고, 다른 쪽이 동의하거나 거절한다. 계정이 없는 파트너는
// 답할 수 없으므로 그때는 요청만으로 충분하다. 공유 데모 계정은 데모를 써
// 보는 모두가 협찬을 함께 쓰므로 요청할 수 없다.
agreementsRouter.post("/:id/cancel", async (req, res) => {
  const { account, database, proposal, side } = openedToChange(req)
  if (isDemoAccount(database, account)) throw new HttpError(403, "데모 계정은 협찬을 취소할 수 없어요.")
  if (eventOver(database, proposal)) throw new HttpError(409, "끝난 행사의 협찬은 취소할 수 없어요.")
  const reason = text(req.body?.reason)
  if (!reason) throw new HttpError(400, "협찬을 취소하려는 이유를 적어 주세요.")
  if (reason.length > 200) throw new HttpError(400, "이유는 200자 이하로 적어 주세요.")
  const { agreement } = agreementFor(database, proposal)
  if (agreement.cancel) throw new HttpError(409, "이미 협찬 취소 요청이 있어요.")
  const now = new Date().toISOString()
  agreement.cancel = { by: side, reason, requestedAt: now }
  agreement.updatedAt = now
  const partner = side === "group" ? proposal.brand.account : proposal.group.account
  if (!partner) {
    agreement.cancel.canceledAt = now
    cancelSponsorship(database, proposal, now)
  }
  await saveDatabase()
  void notify(
    partner,
    "sponsorships",
    "협찬 취소 요청이 왔어요",
    [
      `${account.name}에서 '${proposal.eventName}' 협찬을 취소하자고 요청했어요.`,
      `이유: ${reason}`,
      "임시 전자 계약서에서 동의하거나 거절할 수 있어요.",
    ],
    `/agreements/${encodeURIComponent(agreement.id)}`,
  )
  res.json({ agreement: agreementView(database, agreement, proposal, side) })
})

// 상대편이 동의하면 협찬이 양쪽 모두에서 취소된다.
agreementsRouter.post("/:id/cancel/accept", async (req, res) => {
  const { account, database, proposal, side } = openedToChange(req)
  const { agreement } = agreementFor(database, proposal)
  if (!agreement.cancel) throw new HttpError(409, "협찬 취소 요청이 없어요.")
  if (agreement.cancel.by === side) throw new HttpError(409, "상대가 동의해야 협찬이 취소돼요.")
  // 행사가 끝난 뒤에는 요청할 수 없듯 동의할 수도 없다. 묵혀 둔 요청에 뒤늦게 동의해 끝난
  // 협찬의 결과와 받은 후기를 지우지 못하게 한다. 요청은 거절하거나 거둘 수 있다.
  if (eventOver(database, proposal)) throw new HttpError(409, "끝난 행사의 협찬은 취소할 수 없어요.")
  const now = new Date().toISOString()
  agreement.cancel.canceledAt = now
  agreement.updatedAt = now
  cancelSponsorship(database, proposal, now)
  await saveDatabase()
  void notify(
    side === "group" ? proposal.brand.account : proposal.group.account,
    "sponsorships",
    "협찬이 취소됐어요",
    [`${account.name}에서 '${proposal.eventName}' 협찬 취소에 동의했어요.`],
    `/agreements/${encodeURIComponent(agreement.id)}`,
  )
  res.json({ agreement: agreementView(database, agreement, proposal, side) })
})

// 요청한 쪽이 요청을 거두거나 상대편이 거절한다. 어느 쪽이든 협찬은
// 그대로 남는다.
agreementsRouter.delete("/:id/cancel", async (req, res) => {
  const { account, database, proposal, side } = openedToChange(req)
  const { agreement } = agreementFor(database, proposal)
  if (!agreement.cancel) throw new HttpError(409, "협찬 취소 요청이 없어요.")
  const asked = agreement.cancel.by === side
  delete agreement.cancel
  agreement.updatedAt = new Date().toISOString()
  await saveDatabase()
  void notify(
    side === "group" ? proposal.brand.account : proposal.group.account,
    "sponsorships",
    asked ? "협찬 취소 요청을 거뒀어요" : "협찬 취소 요청이 거절됐어요",
    [
      asked
        ? `${account.name}에서 '${proposal.eventName}' 협찬 취소 요청을 거뒀어요. 협찬은 그대로예요.`
        : `${account.name}에서 '${proposal.eventName}' 협찬 취소 요청을 거절했어요. 협찬은 그대로예요.`,
    ],
    `/agreements/${encodeURIComponent(agreement.id)}`,
  )
  res.json({ agreement: agreementView(database, agreement, proposal, side) })
})

// 이쪽의 현장 PIN을 새로 만든다. 지금 PIN은 바로 막힌다. 공용 데모 계정의
// PIN은 체험하는 모두가 쓰므로 바꿀 수 없다.
agreementsRouter.post("/:id/pin", async (req, res) => {
  const { account, database, proposal, side } = openedToChange(req)
  if (isDemoAccount(database, account)) throw new HttpError(403, "데모 계정은 PIN을 바꿀 수 없어요.")
  const { agreement } = agreementFor(database, proposal)
  const shared = req.body?.page === "group" && side === "brand"
  const groups = shared ? rotateCampaignGroupPin(database, proposal) : (rotateVenuePin(database, proposal, side), [])
  agreement.updatedAt = new Date().toISOString()
  await saveDatabase()
  // PIN은 메일에 넣지 않는다. 각 단체는 자기 계약서에서 새 PIN을 본다.
  for (const group of groups) {
    void notify(
      group.group.account,
      "sponsorships",
      "현장 PIN이 바뀌었어요",
      [`'${group.eventName}' 현장 PIN이 바뀌었어요. 계약서에서 새 PIN을 확인해 주세요.`],
      `/agreements/${encodeURIComponent(group.id)}`,
    )
  }
  res.json({ agreement: agreementView(database, agreement, proposal, side) })
})

// 학생단체가 브랜드가 확인할 SNS 게시물을 올린다.
agreementsRouter.post("/:id/sns-posts", async (req, res) => {
  const opening = openedToChange(req)
  const { account, database, proposal, side } = opening
  if (isDemoAccount(database, account)) throw new HttpError(403, "데모 계정은 SNS 게시물을 다룰 수 없어요.")
  if (side !== "group") throw new HttpError(403, "게시물은 학생단체가 올려요.")
  const { agreement } = agreementFor(database, proposal)
  const posts = agreement.snsPosts ?? []
  if (posts.length >= postLimits.posts) throw new HttpError(400, "게시물은 10개까지 올릴 수 있어요.")
  const { url, reach } = parsePost(req.body)
  assertNewPost(posts, url)
  await postsPerHour.take(senderKey(req, database, account))
  const post: SnsPost = { id: randomUUID(), url, reach, photos: [], status: "pending", addedAt: new Date().toISOString() }
  await fetchViews(post)
  // 호출하는 동안 데이터를 새로 읽었을 수 있어 다시 찾는다.
  const fresh = agreementFor(getDatabase(), proposal).agreement
  if ((fresh.snsPosts?.length ?? 0) >= postLimits.posts) throw new HttpError(400, "게시물은 10개까지 올릴 수 있어요.")
  assertNewPost(fresh.snsPosts ?? [], url)
  ;(fresh.snsPosts ??= []).push(post)
  fresh.updatedAt = post.addedAt
  await saveDatabase()
  tellAboutPost(opening, "확인할 SNS 게시물이 올라왔어요", "협찬 게시물을 올렸어요. 계약서에서 확인해 주세요.")
  res.status(201).json({ agreement: agreementView(getDatabase(), fresh, proposal, side) })
})

// 학생단체가 게시물을 고치면 다시 브랜드의 확인을 기다린다.
agreementsRouter.put("/:id/sns-posts/:postId", async (req, res) => {
  const opening = openedToChange(req)
  const { account, database, proposal, side } = opening
  const { agreement, post } = ownPost(opening, req.params.postId, "group")
  const { url, reach } = parsePost(req.body)
  assertNewPost(agreement.snsPosts!, url, post)
  await postsPerHour.take(senderKey(req, database, account))
  // 조회수를 먼저 읽는다. 호출하는 동안 데이터를 새로 읽으면 앞서 바꾼 것을
  // 잃으므로 바꾸는 일은 그 뒤에 다시 찾아서 한다.
  const read: SnsPost = { ...post, url }
  if (url !== post.url) delete read.youtube
  if (!read.youtube) await fetchViews(read)
  const fresh = ownPost({ ...opening, database: getDatabase() }, req.params.postId, "group")
  assertNewPost(fresh.agreement.snsPosts!, url, fresh.post)
  fresh.post.url = url
  fresh.post.reach = reach
  fresh.post.status = "pending"
  delete fresh.post.reason
  if (read.youtube) fresh.post.youtube = read.youtube
  else delete fresh.post.youtube
  fresh.agreement.updatedAt = new Date().toISOString()
  await saveDatabase()
  tellAboutPost(opening, "확인할 SNS 게시물이 올라왔어요", "협찬 게시물을 고쳤어요. 계약서에서 다시 확인해 주세요.")
  res.json({ agreement: agreementView(getDatabase(), fresh.agreement, proposal, side) })
})

agreementsRouter.delete("/:id/sns-posts/:postId", async (req, res) => {
  const opening = openedToChange(req)
  const { database, proposal, side } = opening
  const { agreement, post } = ownPost(opening, req.params.postId, "group")
  agreement.snsPosts = agreement.snsPosts!.filter((entry) => entry !== post)
  if (agreement.snsPosts.length === 0) delete agreement.snsPosts
  agreement.updatedAt = new Date().toISOString()
  await saveDatabase()
  await forgetPhotos(proposal.id, post.photos)
  res.json({ agreement: agreementView(database, agreement, proposal, side) })
})

// 브랜드가 확인한 게시물은 그때부터 리포트에 들어간다.
agreementsRouter.post("/:id/sns-posts/:postId/confirm", async (req, res) => {
  const opening = openedToChange(req)
  const { database, proposal, side } = opening
  const { agreement, post } = ownPost(opening, req.params.postId, "brand")
  // 브랜드가 본 내용을 함께 받는다. 그사이 단체가 고쳤다면 본 것과 다른 값을
  // 확인하게 되므로 막는다.
  const seen = (req.body ?? {}) as { url?: unknown; reach?: unknown; photos?: unknown }
  const samePhotos = Array.isArray(seen.photos) && seen.photos.join("/") === post.photos.join("/")
  if (seen.url !== post.url || seen.reach !== post.reach || !samePhotos) {
    throw new HttpError(409, "게시물이 바뀌었어요. 화면을 새로 고쳐 다시 확인해 주세요.")
  }
  post.status = "confirmed"
  delete post.reason
  agreement.updatedAt = new Date().toISOString()
  await saveDatabase()
  tellAboutPost(opening, "SNS 게시물이 확인됐어요", "협찬 게시물을 확인했어요. 리포트의 도달에 들어가요.")
  res.json({ agreement: agreementView(database, agreement, proposal, side) })
})

// 브랜드가 이유를 한 줄로 적어 다시 요청한다.
agreementsRouter.post("/:id/sns-posts/:postId/reject", async (req, res) => {
  const opening = openedToChange(req)
  const { database, proposal, side } = opening
  const { agreement, post } = ownPost(opening, req.params.postId, "brand")
  const reason = text(req.body?.reason)
  if (!reason || reason.length > postLimits.reason) throw new HttpError(400, "다시 요청하는 이유를 100자 안으로 적어 주세요.")
  post.status = "rejected"
  post.reason = reason
  agreement.updatedAt = new Date().toISOString()
  await saveDatabase()
  tellAboutPost(opening, "SNS 게시물을 다시 요청했어요", `협찬 게시물을 다시 요청했어요. 이유: ${reason}`)
  res.json({ agreement: agreementView(database, agreement, proposal, side) })
})

// 게시물 도달의 캡처. 항목의 증빙 사진처럼 보관한다.
agreementsRouter.post("/:id/sns-posts/:postId/photos", async (req, res) => {
  const opening = openedToChange(req)
  const { proposal, side } = opening
  const { post } = ownPost(opening, req.params.postId, "group")
  if (post.photos.length >= postLimits.photos) throw new HttpError(409, "캡처는 게시물마다 3장까지 올릴 수 있어요.")
  const parsed = parsePhoto(req.body?.image)
  if (!parsed) throw new HttpError(400, "사진은 PNG, JPG, WebP로 올려 주세요.")
  const photo = parsed.name
  const store = photos()
  await store.put(proposal.id, photo, parsed.bytes)
  try {
    const fresh = ownPost({ ...opening, database: getDatabase() }, req.params.postId, "group")
    if (fresh.post.photos.length >= postLimits.photos) throw new HttpError(409, "캡처는 게시물마다 3장까지 올릴 수 있어요.")
    fresh.post.photos.push(photo)
    const reopened = reopenPost(fresh.post)
    fresh.agreement.updatedAt = new Date().toISOString()
    await saveDatabase()
    if (reopened) tellAboutPost(opening, "확인할 SNS 게시물이 올라왔어요", "협찬 게시물을 고쳤어요. 계약서에서 다시 확인해 주세요.")
    res.status(201).json({ agreement: agreementView(getDatabase(), fresh.agreement, proposal, side) })
  } catch (error) {
    await store.remove(proposal.id, [photo])
    throw error
  }
})

agreementsRouter.delete("/:id/sns-posts/:postId/photos/:photo", async (req, res) => {
  const opening = openedToChange(req)
  const { database, proposal, side } = opening
  const { agreement, post } = ownPost(opening, req.params.postId, "group")
  const photo = String(req.params.photo)
  if (!post.photos.includes(photo)) throw new HttpError(404, "사진을 찾을 수 없어요.")
  post.photos = post.photos.filter((entry) => entry !== photo)
  const reopened = reopenPost(post)
  agreement.updatedAt = new Date().toISOString()
  await saveDatabase()
  await forgetPhotos(proposal.id, [photo])
  if (reopened) tellAboutPost(opening, "확인할 SNS 게시물이 올라왔어요", "협찬 게시물을 고쳤어요. 계약서에서 다시 확인해 주세요.")
  res.json({ agreement: agreementView(database, agreement, proposal, side) })
})

// 항목이 속한 쪽이 항목을 완료로(또는 아직으로) 표시하고 링크를 보관한다.
agreementsRouter.patch("/:id/items/:itemId", async (req, res) => {
  const { database, proposal, side } = openedToChange(req)
  const { agreement, item } = ownItem(database, proposal, req.params.itemId, side)
  const links = req.body?.links === undefined ? undefined : parseLinks(req.body.links)
  if (links) item.links = links
  if (req.body?.done === true) item.doneAt ??= new Date().toISOString()
  if (req.body?.done === false) delete item.doneAt
  agreement.updatedAt = new Date().toISOString()
  await saveDatabase()
  res.json({ agreement: agreementView(database, agreement, proposal, side) })
})

// 증빙 사진이다(lib/photos.ts. 디스크에 두고, Vercel에서는 Postgres에 둔다).
// 항목마다 세 장까지다.
agreementsRouter.post("/:id/items/:itemId/photos", async (req, res) => {
  const { database, proposal, side } = openedToChange(req)
  const { item } = ownItem(database, proposal, req.params.itemId, side)
  if (item.photos.length >= agreementLimits.photos) throw new HttpError(409, "사진은 할 일마다 3장까지 올릴 수 있어요.")
  const parsed = parsePhoto(req.body?.image)
  if (!parsed) throw new HttpError(400, "사진은 PNG, JPG, WebP로 올려 주세요.")
  const photo = parsed.name
  const store = photos()
  await store.put(proposal.id, photo, parsed.bytes)
  try {
    // 다시 찾는다. 사진이 들어오는 동안 데이터를 새로 읽었을 수 있다.
    const fresh = ownItem(getDatabase(), proposal, req.params.itemId, side)
    // 사진이 들어오는 동안 함께 온 요청이 자리를 채웠을 수 있다.
    if (fresh.item.photos.length >= agreementLimits.photos) throw new HttpError(409, "사진은 할 일마다 3장까지 올릴 수 있어요.")
    fresh.item.photos.push(photo)
    fresh.agreement.updatedAt = new Date().toISOString()
    await saveDatabase()
    res.status(201).json({ agreement: agreementView(getDatabase(), fresh.agreement, proposal, side) })
  } catch (error) {
    // 데이터가 사진을 넣기 전으로 돌아갔으므로 사진 저장소도 돌린다.
    await store.remove(proposal.id, [photo])
    throw error
  }
})

agreementsRouter.delete("/:id/items/:itemId/photos/:photo", async (req, res) => {
  const { database, proposal, side } = openedToChange(req)
  const { agreement, item } = ownItem(database, proposal, req.params.itemId, side)
  const photo = String(req.params.photo)
  if (!item.photos.includes(photo)) throw new HttpError(404, "사진을 찾을 수 없어요.")
  item.photos = item.photos.filter((entry) => entry !== photo)
  agreement.updatedAt = new Date().toISOString()
  await saveDatabase()
  await forgetPhotos(proposal.id, [photo])
  res.json({ agreement: agreementView(database, agreement, proposal, side) })
})

// 양쪽에게만 사진을 보여 준다. 페이지는 로그인 토큰으로 가져온다.
agreementsRouter.get("/:id/photos/:photo", async (req, res) => {
  const { database, proposal } = opened(req)
  const agreement = database.agreements.find((entry) => entry.id === proposal.id)
  const photo = String(req.params.photo)
  const kept = [...(agreement?.items ?? []), ...(agreement?.snsPosts ?? [])].some((item) => item.photos.includes(photo))
  if (!photoName.test(photo) || !kept) {
    throw new HttpError(404, "사진을 찾을 수 없어요.")
  }
  const bytes = await photos().get(proposal.id, photo)
  if (!bytes) throw new HttpError(404, "사진을 찾을 수 없어요.")
  res.type(photoType(photo))
  res.set("Cache-Control", "private, max-age=3600")
  res.send(bytes)
})
