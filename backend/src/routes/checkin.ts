import { randomBytes } from "node:crypto"
import { Router } from "express"

import type { Request } from "express"

import { todayInKorea } from "../lib/dates.js"
import {
  countSurvey,
  findCoupon,
  issueCoupon,
  issuePass,
  markSurveyed,
  markVisit,
  passSql,
  readPass,
  settleEventCoupons,
} from "../lib/passRows.js"
import { HttpError } from "../lib/errors.js"
import { notify } from "../lib/notices.js"
import { campaignUntil } from "../lib/plan.js"
import {
  assertOpen,
  checkInKinds,
  couponDays,
  couponsValidFrom,
  eventOf,
  isDemoEvent,
  metricEntry,
  parseKind,
  passLimit,
  recordMetric,
  scanCeiling,
} from "../lib/measurements.js"
import {
  activeMethodsOf,
  confirmsAt,
  isVenueKind,
  methodKinds,
  parseAmount,
  usesMethod,
  venueCountsOf,
  venueMetrics,
} from "../lib/methods.js"
import { surveyOptions, text } from "../lib/validation.js"
import { clientKey, createRateLimit } from "../lib/rateLimit.js"
import type { Sql } from "../lib/sql.js"
import { getDatabase, retryConflicts, saveDatabase } from "../store.js"
import type { ChatSide, Database, EventSponsor, Measurement, PassCoupon } from "../types.js"

// 참여자가 행사의 QR을 스캔해 닿는 페이지다. 로그인이 필요 없으므로 행사는
// 주소에 담긴 코드만으로 찾는다.
export const checkInRouter = Router()

function measurementFor(code: string) {
  const database = getDatabase()
  const measurement = database.measurements.find((item) => item.code === code)
  const event = measurement && eventOf(database, measurement)
  if (!measurement || !event) throw new HttpError(404, "행사를 찾을 수 없어요. QR을 다시 스캔해 주세요.")
  return { measurement, event }
}

// 참여자가 받을 수 있는 쿠폰이다. 브랜드가 행사를 협찬하면 협찬사마다 하나씩
// (협찬의 id로), 아니면 행사 자체의 것 하나("event")다. 확정된 방식에 쿠폰이
// 들어 있는 협찬만 해당한다(lib/methods.ts).
const eventCoupon = "event"

function couponsOf(measurement: Measurement) {
  if (measurement.sponsors.length) {
    return measurement.sponsors
      .filter((sponsor) => usesMethod(activeMethodsOf(measurement, sponsor), "coupon"))
      .map((sponsor) => ({ id: sponsor.id, ...sponsor.coupon }))
  }
  return usesMethod(activeMethodsOf(measurement), "coupon") ? [{ id: eventCoupon, ...measurement.goals.coupon }] : []
}

// id로 찾는 패스의 쿠폰이다. 행사의 것은 패스 자체에, 협찬사의 것은 그
// id 아래에 있다.
function passCoupon(pass: Measurement["passes"][string], id: string): PassCoupon | undefined {
  return id === eventCoupon ? pass : pass.sponsors?.[id]
}

// 참여자가 보는 것이다. 행사, 단체, 쿠폰이다.
checkInRouter.get("/:code", (req, res) => {
  const { measurement, event } = measurementFor(req.params.code)
  const group = getDatabase().accounts.find((account) => account.id === measurement.accountId)
  res.json({
    eventName: event.name,
    eventDate: event.date,
    groupName: group?.name ?? "",
    coupons: couponsOf(measurement),
    // 상시 캠페인이다. 행사 날짜 대신 새 쿠폰을 주는지와 쿠폰의 사용 기한을 쓴다.
    ...(measurement.alwaysOn
      ? {
          alwaysOn: true,
          open: isDemoEvent(getDatabase(), measurement) || campaignUntil(getDatabase(), measurement.accountId) !== null,
          couponDays,
        }
      : {}),
  })
})

// 주소마다 1분에 기록할 수 있는 수를 제한한다. 행사장 와이파이 하나에 몰리는
// 것을 기준으로 잡았다. 가장 붐빌 때 1분에 200명(#315)이 스캔, 쿠폰, 설문을 한
// 번씩 하면 600건이다.
const recordsPerClient = createRateLimit({
  label: "현장 성과 기록",
  limit: 600,
  windowMs: 60 * 1000,
  message: "기록 요청이 너무 많아요. 잠시 후 다시 시도해 주세요.",
})

// 같은 주소에서 한 행사를 스캔하는 수를 행사 규모에 맞춰 제한한다. 폰 하나는
// 페이지가 자기 패스를 보관해 한 번만 세지만, 행사장 와이파이에서는 여러 폰이 한
// 주소로 보인다. 브라우저 정보는 키에 넣지 않는다. 같은 기종은 값이 같아 실제
// 참여자가 막히고, 부풀리려는 쪽은 값을 바꿔 피할 수 있다. 한도는 예상 인원의
// 1/4이다(9,000명이면 2,250번으로, 가장 붐비는 10분의 2,000명을 받는다). 여기
// `limit`은 어떤 행사도 넘지 못하는 값이다.
const scansPerAddress = createRateLimit({
  label: "현장 QR 스캔",
  limit: passLimit,
  windowMs: 10 * 60 * 1000,
  message: "이 네트워크에서 QR 스캔이 너무 많아요. 잠시 후 다시 시도해 주세요.",
})

// 상시 캠페인에는 예상 인원이 없어 가장 낮은 값을 쓴다.
const scansFromOneAddress = (database: Database, measurement: Measurement) =>
  measurement.alwaysOn ? 30 : Math.max(30, Math.ceil(scanCeiling(database, measurement) / 12))

// 쿠폰이 어디까지 쓸 수 있는지다. 상시 캠페인의 쿠폰만 기한이 쿠폰마다 있다.
const couponExpiry = (measurement: Measurement, issuedAt: string | undefined) =>
  measurement.alwaysOn && issuedAt ? new Date(Date.parse(issuedAt) + couponDays * 24 * 60 * 60 * 1000).toISOString() : undefined

// 직원 PIN이 틀린 횟수를 주소와 행사별로, 행사 단독으로도 센다. 체크인 주소는 참가자
// 누구나 알므로 행사 한도는 낯선 사람도 채울 수 있다. 그래서 행사 한도가 차도 맞는 PIN은
// 들어가고(2026-11-27 결정), 틀린 시도만 막는다. 추측은 주소별 한도가 늦춘다(주소 하나에서
// 15분에 5번, 여섯 자리 숫자 100만 개를 모두 시도하려면 주소 하나로 약 5만 시간).
const pinFailures = createRateLimit({
  label: "직원 PIN · 주소별",
  limit: 5,
  windowMs: 15 * 60 * 1000,
  message: "직원 PIN을 너무 많이 틀렸어요. 15분 뒤에 다시 시도해 주세요.",
})
const pinFailuresPerEvent = createRateLimit({
  label: "직원 PIN · 행사별",
  limit: 30,
  windowMs: 15 * 60 * 1000,
  message: "이 행사의 직원 PIN이 너무 많이 틀렸어요. 15분 뒤에 다시 시도해 주세요.",
})

// PIN을 맞힌 주소를 표시한다. 행사 한도는 PIN을 모르는 사람도 채울 수 있으므로, 이미 맞힌
// 직원은 그 한도에 막히지 않게 한다. 주소와 행사별 한도는 그대로 걸린다.
const pinVerified = createRateLimit({
  label: "직원 PIN 확인 기록",
  limit: 1_000_000,
  windowMs: 12 * 60 * 60 * 1000,
  message: "직원 PIN을 확인한 주소",
})
// 이미 맞힌 주소들의 틀린 시도는 행사와 맞힌 PIN마다 따로 센다. 행사의 PIN 하나를 아는
// 사람(다른 협찬사 직원이나 단체)이 주소를 여럿 맞혀 두고 다른 협찬사의 매장 PIN을 추측하는
// 것을 막는다. 이 한도는 같은 PIN을 맞힌 주소만 채울 수 있어, 모르는 사람도, 다른 PIN을 아는
// 사람도 직원을 막지 못한다.
const pinFailuresKnown = createRateLimit({
  label: "직원 PIN · 확인된 주소의 행사별",
  limit: 30,
  windowMs: 15 * 60 * 1000,
  message: "이 행사의 직원 PIN이 너무 많이 틀렸어요. 15분 뒤에 다시 시도해 주세요.",
})

const wrongCouponNumber = "쿠폰 번호를 찾을 수 없어요. 다시 확인해 주세요."

// 직원이 입력하는 쿠폰 번호다. 헷갈리는 0/O와 1/I는 쓰지 않는다.
const couponAlphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"

function newCouponNumber(passes: Measurement["passes"]) {
  const taken = new Set(
    Object.values(passes).flatMap((pass) => [pass.coupon, ...Object.values(pass.sponsors ?? {}).map((item) => item.coupon)]),
  )
  let number: string
  do {
    number = couponNumber()
  } while (taken.has(number))
  return number
}

const couponNumber = () => `UC-${Array.from(randomBytes(6), (byte) => couponAlphabet[byte % couponAlphabet.length]).join("")}`

// 참여자가 답해도 되는 세 가지 질문은 패스가 있어야 받는다. 행사의 집계만
// 보관하고, 패스는 답했다는 사실만 기억한다.
checkInRouter.post("/:code/survey", async (req, res) => {
  await recordsPerClient.take(clientKey(req))
  await retryConflicts(() => recordSurvey(req))
  res.status(201).json({ ok: true })
})

async function recordSurvey(req: Request<{ code: string }>) {
  const { measurement } = measurementFor(req.params.code)
  const passId = text(req.body?.pass)
  const sql = passSql()
  if (sql ? !(await readPass(sql, req.params.code, passId)) : !Object.hasOwn(measurement.passes, passId)) {
    throw new HttpError(403, "참여 기록을 찾을 수 없어요. QR을 다시 스캔해 주세요.")
  }
  const pass = sql ? undefined : measurement.passes[passId]
  if (pass?.surveyed) throw new HttpError(409, "이미 설문에 답했어요.")
  const pick = (key: keyof typeof surveyOptions) => {
    const value = text(req.body?.[key])
    return (surveyOptions[key] as readonly string[]).includes(value) ? value : undefined
  }
  const keys = Object.keys(surveyOptions) as (keyof typeof surveyOptions)[]
  const answers = Object.fromEntries(keys.map((key) => [key, pick(key)])) as Partial<Record<keyof typeof surveyOptions, string>>
  if (!keys.some((key) => answers[key])) throw new HttpError(400, "답을 하나 이상 골라 주세요.")
  if (sql) {
    if (!(await markSurveyed(sql, req.params.code, passId, answers))) throw new HttpError(409, "이미 설문에 답했어요.")
    return
  }
  countSurvey(measurement, answers)
  pass!.surveyed = true
  await saveDatabase()
}

// Postgres에서의 스캔과 쿠폰이다. 문서를 쓰지 않고, 답의 번호는 행에서 센다.
async function recordInRows(req: Request<{ code: string }>, sql: Sql, kind: "scans" | "coupons") {
  const { measurement } = measurementFor(req.params.code)
  const code = req.params.code
  const at = new Date()
  if (kind === "scans") {
    const ceiling = scanCeiling(getDatabase(), measurement)
    if (measurement.metrics.scans >= ceiling) {
      await tellCeilingFull(measurement)
      throw new HttpError(409, "이 행사의 참여 수가 상한에 닿아 더 기록하지 않아요. 행사 주최 측에 알려 주세요.")
    }
    const pass = randomBytes(16).toString("hex")
    const { before, added } = await issuePass(sql, code, pass, Math.min(passLimit, ceiling))
    if (!added) {
      if (before < passLimit) await tellCeilingFull(measurement)
      throw new HttpError(
        409,
        before >= passLimit
          ? "이 행사의 참여 기록이 가득 찼어요. 행사 주최 측에 알려 주세요."
          : "이 행사의 참여 수가 상한에 닿아 더 기록하지 않아요. 행사 주최 측에 알려 주세요.",
      )
    }
    return { entry: metricEntry(measurement, "scans", undefined, before + 1, at), pass }
  }
  await settleEventCoupons(sql, measurement)
  const passId = text(req.body?.pass)
  const state = await readPass(sql, code, passId)
  if (!state) throw new HttpError(403, "참여 기록을 찾을 수 없어요. QR을 다시 스캔해 주세요.")
  const offered = couponsOf(measurement)
  const couponId = text(req.body?.couponId) || (offered.length === 1 ? offered[0].id : "")
  if (!offered.some((item) => item.id === couponId)) {
    throw new HttpError(404, "쿠폰을 찾을 수 없어요. 화면을 새로 고쳐 주세요.")
  }
  if (state.coupons.some((item) => item.couponId === couponId)) throw new HttpError(409, "이미 쿠폰을 받았어요.")
  const sponsor = measurement.sponsors.find((item) => item.id === couponId)
  // 번호가 겹치거나 같은 패스가 동시에 받으면 들어가지 않는다. 동시에 받은 것이면 위의 확인에 걸린다.
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const coupon = couponNumber()
    const { added, total } = await issueCoupon(sql, code, passId, couponId, sponsor?.id, coupon)
    if (added) return { entry: metricEntry(measurement, "coupons", sponsor, total, at), coupon }
    const now = await readPass(sql, code, passId)
    if (now?.coupons.some((item) => item.couponId === couponId)) throw new HttpError(409, "이미 쿠폰을 받았어요.")
  }
  throw new HttpError(503, "쿠폰을 만들지 못했어요. 다시 시도해 주세요.")
}

// 참여자의 폰이다. 스캔하면 패스가 돌아오고, 패스는 쿠폰마다 한 번씩
// 받아(`couponId`는 쿠폰이 하나뿐이면 생략할 수 있다) 각자 번호를 얻는다.
// 매장 방문은 여기서 기록하지 않는다.
checkInRouter.post("/:code/:kind", async (req, res) => {
  await recordsPerClient.take(clientKey(req))
  const first = measurementFor(req.params.code)
  const kind = parseKind(req.params.kind, checkInKinds)
  if (kind !== "visits") assertOpen(getDatabase(), first.measurement, first.event, kind)
  // 데모 계정의 행사는 방문자가 써 볼 수 있게 열려 있다. 다시 시도해도 스캔은
  // 한 번이므로 한도는 여기서 한 번만 센다.
  if (kind === "scans" && !isDemoEvent(getDatabase(), first.measurement)) {
    await scansPerAddress.take(`${clientKey(req)} ${req.params.code}`, scansFromOneAddress(getDatabase(), first.measurement))
  }
  // 행사 현장에서 몰리는 쓰기라, 다른 복사본에 밀리면 최신 데이터에서 다시 한다.
  res.json(await retryConflicts(() => recordCheckIn(req, kind)))
})

async function recordCheckIn(req: Request<{ code: string }>, kind: ReturnType<typeof parseKind>) {
  const { measurement, event } = measurementFor(req.params.code)
  if (kind !== "visits") assertOpen(getDatabase(), measurement, event, kind)

  const sql = passSql()
  if (sql && (kind === "scans" || kind === "coupons")) return recordInRows(req, sql, kind)
  if (kind === "scans") {
    if (Object.keys(measurement.passes).length >= passLimit) {
      throw new HttpError(409, "이 행사의 참여 기록이 가득 찼어요. 행사 주최 측에 알려 주세요.")
    }
    if (measurement.metrics.scans >= scanCeiling(getDatabase(), measurement)) {
      await tellCeilingFull(measurement)
      throw new HttpError(409, "이 행사의 참여 수가 상한에 닿아 더 기록하지 않아요. 행사 주최 측에 알려 주세요.")
    }
    const entry = recordMetric(measurement, kind)
    const pass = randomBytes(16).toString("hex")
    measurement.passes[pass] = measurement.alwaysOn ? { issuedAt: new Date().toISOString() } : {}
    await saveDatabase()
    return { entry, pass }
  }
  if (kind === "visits") {
    throw new HttpError(403, "매장 방문은 매장 직원 화면에서 확인해요.")
  }

  const passId = text(req.body?.pass)
  if (!Object.hasOwn(measurement.passes, passId)) {
    throw new HttpError(403, "참여 기록을 찾을 수 없어요. QR을 다시 스캔해 주세요.")
  }
  const pass = measurement.passes[passId]
  const offered = couponsOf(measurement)
  const couponId = text(req.body?.couponId) || (offered.length === 1 ? offered[0].id : "")
  if (!offered.some((item) => item.id === couponId)) {
    throw new HttpError(404, "쿠폰을 찾을 수 없어요. 화면을 새로 고쳐 주세요.")
  }
  const sponsor = measurement.sponsors.find((item) => item.id === couponId)
  if (passCoupon(pass, couponId)?.coupon) throw new HttpError(409, "이미 쿠폰을 받았어요.")
  const coupon = newCouponNumber(measurement.passes)
  if (sponsor) pass.sponsors = { ...pass.sponsors, [sponsor.id]: { coupon } }
  else pass.coupon = coupon
  // 상시 캠페인의 패스는 쿠폰과 함께 7일을 다시 시작한다.
  if (measurement.alwaysOn) pass.issuedAt = new Date().toISOString()
  const entry = recordMetric(measurement, kind, sponsor)
  await saveDatabase()
  return { entry, coupon }
}

// 참여자의 폰이 매장이 방문을 확인했는지 묻는다.
checkInRouter.get("/:code/passes/:pass", async (req, res) => {
  const { measurement } = measurementFor(req.params.code)
  const sql = passSql()
  if (sql) {
    await settleEventCoupons(sql, measurement)
    const state = await readPass(sql, req.params.code, text(req.params.pass))
    if (!state) throw new HttpError(404, "참여 기록을 찾을 수 없어요. QR을 다시 스캔해 주세요.")
    const coupons = Object.fromEntries(
      couponsOf(measurement).map(({ id }) => {
        const taken = state.coupons.find((item) => item.couponId === id)
        const number = taken && !taken.number.startsWith("legacy-") ? taken.number : null
        return [id, { number, visited: Boolean(taken?.visited), expiresAt: couponExpiry(measurement, taken?.issuedAt) }]
      }),
    )
    return void res.json({ coupons })
  }
  if (!Object.hasOwn(measurement.passes, req.params.pass)) {
    throw new HttpError(404, "참여 기록을 찾을 수 없어요. QR을 다시 스캔해 주세요.")
  }
  const pass = measurement.passes[req.params.pass]
  const coupons = Object.fromEntries(
    couponsOf(measurement).map(({ id }) => {
      const taken = passCoupon(pass, id)
      const expiresAt = typeof taken?.coupon === "string" ? couponExpiry(measurement, taken.issuedAt) : undefined
      return [id, { number: typeof taken?.coupon === "string" ? taken.coupon : null, visited: Boolean(taken?.visit), expiresAt }]
    }),
  )
  res.json({ coupons })
})

// 매장 직원의 기기(/check-in/<code>/staff)다. 참여자의 쿠폰 번호와 직원 PIN이
// 방문 한 건을 기록한다. 브랜드가 행사를 협찬하면 매장마다 자기 PIN이 있고,
// 그 PIN은 자기 쿠폰만 확인한다. PIN을 참여자의 폰에서 입력하거나 보내는
// 일은 없다.
checkInRouter.post("/:code/staff/visits", async (req, res) => {
  await recordsPerClient.take(clientKey(req))
  res.json(await retryConflicts(() => recordVisit(req)))
})

async function recordVisit(req: Request<{ code: string }>) {
  const { measurement, event } = measurementFor(req.params.code)
  assertOpen(getDatabase(), measurement, event, "visits")
  const sponsor = await staffShare(req, measurement)
  if (!usesMethod(activeMethodsOf(measurement, sponsor), "visit")) {
    throw new HttpError(409, "이 협찬은 매장 방문을 확인하지 않아요.")
  }
  const couponId = sponsor?.id ?? eventCoupon
  const number = text(req.body?.coupon).toUpperCase()
  const validFrom = couponsValidFrom(getDatabase(), measurement)
  const sql = passSql()
  if (sql) {
    await settleEventCoupons(sql, measurement)
    const { marked, total } = number ? await markVisit(sql, req.params.code, number, couponId, sponsor?.id, validFrom) : { marked: false, total: 0 }
    if (!marked) {
      const found = number ? await findCoupon(sql, req.params.code, number) : undefined
      if (found?.couponId === couponId) {
        throw new HttpError(409, validFrom && !found.visited ? "쿠폰 사용 기간이 지났어요." : "이미 방문이 확인된 쿠폰이에요.")
      }
      throw new HttpError(404, found ? "다른 매장의 쿠폰이에요. 쿠폰에 적힌 매장을 확인해 주세요." : wrongCouponNumber)
    }
    return { entry: metricEntry(measurement, "visits", sponsor, total, new Date()), store: (sponsor?.coupon ?? measurement.goals.coupon).store }
  }
  const taken = number
    ? Object.values(measurement.passes)
        .map((pass) => passCoupon(pass, couponId))
        .find((item) => item?.coupon === number)
    : undefined
  if (!taken) {
    const elsewhere =
      number &&
      Object.values(measurement.passes).some((pass) =>
        [pass.coupon, ...Object.values(pass.sponsors ?? {}).map((item) => item.coupon)].includes(number),
      )
    throw new HttpError(
      404,
      elsewhere ? "다른 매장의 쿠폰이에요. 쿠폰에 적힌 매장을 확인해 주세요." : wrongCouponNumber,
    )
  }
  if (taken.visit) throw new HttpError(409, "이미 방문이 확인된 쿠폰이에요.")
  if (validFrom && (taken.issuedAt ?? "") < validFrom.toISOString()) throw new HttpError(409, "쿠폰 사용 기간이 지났어요.")
  taken.visit = true
  const entry = recordMetric(measurement, "visits", sponsor)
  await saveDatabase()
  return { entry, store: (sponsor?.coupon ?? measurement.goals.coupon).store }
}

// 틀린 PIN은 주소(이 행사에서)와 행사에 세며(`reservePin`이 이미 셌다), 운영자 경보가
// 읽는 오늘의 집계에도 넣는다.
async function refusePin(req: Request, message: string): Promise<never> {
  const measurement = getDatabase().measurements.find((item) => item.code === req.params.code)
  if (measurement) {
    const today = todayInKorea()
    measurement.pinMisses = { day: today, count: measurement.pinMisses?.day === today ? measurement.pinMisses.count + 1 : 1 }
    // 기록일 뿐이므로 저장에 실패해도 답은 바뀌지 않는다.
    await saveDatabase().catch(() => undefined)
  }
  throw new HttpError(403, message)
}

// 행사의 PIN마다의 주인이다. 단체 PIN은 "group", 협찬사가 없는 동안의 매장 PIN은
// "event", 그 뒤에는 협찬사 id다.
const pinHolders = (measurement: Measurement) => [
  "group",
  ...(measurement.sponsors.length ? measurement.sponsors.map((sponsor) => sponsor.id) : ["event"]),
]

// 이 주소가 이 행사에서 맞힌 적 있는 PIN의 주인. 처음 보는 주소면 없음.
async function knownHolder(req: Request, measurement: Measurement) {
  const here = `${clientKey(req)} ${req.params.code}`
  for (const holder of pinHolders(measurement)) if (await pinVerified.seen(`${here} ${holder}`)) return holder
  return undefined
}

// PIN을 비교하기 전에 센다. 비교한 뒤에 세면 한꺼번에 보낸 추측이 모두 한도 검사를
// 통과한다. 맞으면 `releasePin`으로 돌려주므로 직원의 정상 확인은 한도를 쓰지 않는다.
// 행사 한도가 찼으면 그 답(429)을 `full`로 돌려준다. PIN이 맞으면 무시하고, 틀리면 던진다.
async function reservePin(req: Request, measurement: Measurement) {
  const here = `${clientKey(req)} ${req.params.code}`
  try {
    await pinFailures.take(here)
  } catch (error) {
    // 넘친 요청이 센 것은 돌려준다. PIN을 보지 않고 거절했으므로 틀린 시도가 아니다. 남기면 같은
    // 주소의 직원 여럿이 맞는 PIN을 한꺼번에 보냈을 때 그 주소가 15분 동안 막힌다. 틀린 추측은
    // 한도까지 그대로 남는다.
    await pinFailures.release(here)
    throw error
  }
  const known = await knownHolder(req, measurement)
  let full: HttpError | undefined
  try {
    if (known) await pinFailuresKnown.take(`${req.params.code} ${known}`)
    else await pinFailuresPerEvent.take(String(req.params.code))
  } catch (error) {
    if (!(error instanceof HttpError) || error.status !== 429) throw error
    full = error
  }
  return { known, full }
}

// `known`은 `reservePin`의 답이고 `holder`는 방금 맞힌 PIN의 주인이다. 센 쪽 한도에만
// 돌려준다. 다른 쪽에 돌려주면 다른 사람의 틀린 시도가 지워진다.
async function releasePin(req: Request, known: string | undefined, holder: string) {
  const here = `${clientKey(req)} ${req.params.code}`
  await pinFailures.release(here)
  await (known ? pinFailuresKnown.release(`${req.params.code} ${known}`) : pinFailuresPerEvent.release(String(req.params.code)))
  if (known !== holder) await pinVerified.hit(`${here} ${holder}`)
}

// QR 스캔 상한이 찼다고 행사 주인에게 하루 한 번 알린다. 주인은 QR 팝업에서 상한을 늘린다.
async function tellCeilingFull(seen: Measurement) {
  // 기다리는 사이 데이터를 새로 읽었을 수 있어 지금의 측정을 다시 찾는다.
  const measurement = getDatabase().measurements.find((item) => item.code === seen.code) ?? seen
  const today = todayInKorea()
  if (measurement.ceilingFullOn === today) return
  measurement.ceilingFullOn = today
  // 알림 기록일 뿐이므로 저장에 실패해도 답은 바뀌지 않는다.
  await saveDatabase().catch(() => undefined)
  const database = getDatabase()
  const owner = database.accounts.find((item) => item.id === measurement.accountId)
  const event = eventOf(database, measurement)
  void notify(
    owner,
    "account",
    "QR 참여 기록이 상한에 닿았어요",
    [
      `'${event?.name ?? ""}'의 QR 참여 기록이 상한에 닿아 새 참가자를 기록하지 않고 있어요.`,
      "실제 참가자가 막혔다면 QR 팝업에서 상한을 늘려 주세요.",
    ],
    "/measurement",
  )
}

// 운영자가 정지한 계정은 PIN으로 현장 기록(방문, 집계)을 남기지 못한다. 행사의 주인이나,
// 매장 PIN이면 그 협찬사가 정지됐을 때다. 참가자의 QR과 쿠폰은 그대로 둬, 이미 온
// 참가자와 상대 쪽이 피해를 보지 않게 한다(2026-11-27 결정).
function assertActiveAtVenue(measurement: Measurement, sponsor?: EventSponsor) {
  const database = getDatabase()
  const suspended = (id: string | undefined) => Boolean(id && database.accounts.find((item) => item.id === id)?.suspendedAt)
  const brandOf = (sponsorshipId: string) =>
    Object.entries(database.sponsorships).find(([, list]) => list.some((item) => item.id === sponsorshipId))?.[0]
  if (suspended(measurement.accountId) || (sponsor && suspended(brandOf(sponsor.id)))) {
    throw new HttpError(403, "운영 정책에 따라 멈춘 계정이라 현장 기록을 받을 수 없어요.")
  }
}

// 브랜드의 페이지(/staff)는 받은 매장 PIN에 해당하는 몫을 연다. 협찬사의
// 몫이거나, 협찬사가 없는 동안에는 행사 자체의 몫이다.
async function staffShare(req: Request, measurement: Measurement): Promise<EventSponsor | undefined> {
  const { known, full } = await reservePin(req, measurement)
  const pin = text(req.body?.pin)
  const sponsor = measurement.sponsors.find((item) => item.staffPin === pin)
  if (measurement.sponsors.length ? !sponsor : pin !== measurement.staffPin) {
    if (full) throw full
    await refusePin(req, "직원 PIN이 맞지 않아요. 행사 주최 측에 확인해 주세요.")
  }
  await releasePin(req, known, sponsor?.id ?? "event")
  assertActiveAtVenue(measurement, sponsor)
  return sponsor
}

// 학생단체의 페이지(/group)는 단체 자신의 PIN을 받아 행사의 모든 몫을
// 연다.
async function checkGroupPin(req: Request, measurement: Measurement) {
  const { known, full } = await reservePin(req, measurement)
  if (text(req.body?.pin) !== measurement.groupPin) {
    if (full) throw full
    await refusePin(req, "단체 확인 PIN이 맞지 않아요. 임시 전자 계약서에서 확인해 주세요.")
  }
  await releasePin(req, known, "group")
  assertActiveAtVenue(measurement)
}

// 현장 페이지가 보여 주는 몫 하나다. 누구의 것인지, 이쪽이 거기서 확정하는
// 방식(단독이거나 상대편과 함께), 지금까지의 집계를 담는다.
function venueShare(measurement: Measurement, sponsor: EventSponsor | undefined, side: ChatSide) {
  const counts = sponsor?.metrics ?? measurement.metrics
  return {
    id: sponsor?.id ?? eventCoupon,
    brandName: sponsor?.brandName ?? null,
    store: (sponsor?.coupon ?? measurement.goals.coupon).store,
    kinds: activeMethodsOf(measurement, sponsor)
      .filter((method) => confirmsAt(method, side))
      .map((method) => method.kind),
    counts: { coupons: counts.coupons, visits: counts.visits, ...venueCountsOf(counts) },
  }
}

// PIN이 맞으면 현장 페이지가 행사와 함께 보여 주는 것이다. 브랜드의
// 페이지는 자기 몫을, 단체의 페이지는 모든 몫을 보여 준다.
checkInRouter.post("/:code/staff/session", async (req, res) => {
  await recordsPerClient.take(clientKey(req))
  const { measurement, event } = measurementFor(req.params.code)
  const sponsor = await staffShare(req, measurement)
  res.json({ eventName: event.name, eventDate: event.date, shares: [venueShare(measurement, sponsor, "brand")] })
})

checkInRouter.post("/:code/group/session", async (req, res) => {
  await recordsPerClient.take(clientKey(req))
  const { measurement, event } = measurementFor(req.params.code)
  await checkGroupPin(req, measurement)
  const sponsors = measurement.sponsors.length ? measurement.sponsors : [undefined]
  res.json({
    eventName: event.name,
    eventDate: event.date,
    shares: sponsors.map((sponsor) => venueShare(measurement, sponsor, "group")),
  })
})

// 현장 페이지는 이쪽이 확정한 방식으로 몫의 확정된 방법 중 하나로 기록한다
// (나눠 준 샘플, 도장 찍은 부스 방문, 확인한 게시글이나 설문, 구매, 준 굿즈,
// 응모, 가입, 체험). 또는 실수를 되돌린다(음수이며 0 밑으로는 내려가지
// 않는다). 행사 기간과 그다음 날에만 되며, 데모 계정은 예외다.
async function recordAtVenue(req: Request, side: ChatSide) {
  await recordsPerClient.take(clientKey(req))
  const { measurement, event } = measurementFor(String(req.params.code))
  let sponsor: EventSponsor | undefined
  if (side === "brand") sponsor = await staffShare(req, measurement)
  else {
    await checkGroupPin(req, measurement)
    const share = text(req.body?.share) || eventCoupon
    sponsor = measurement.sponsors.find((item) => item.id === share)
    if (measurement.sponsors.length ? !sponsor : share !== eventCoupon) {
      throw new HttpError(404, "협찬을 찾을 수 없어요. 화면을 새로 고쳐 주세요.")
    }
  }
  // PIN을 확인하는 동안 데이터를 새로 읽었을 수 있어 측정과 몫을 다시 찾는다. 옛 것에 기록하면
  // 기록했다고 답하고 저장되지는 않는다.
  return countAtVenue(req, side, sponsor?.id)
}

function findShare(code: string, sponsorId: string | undefined) {
  const { measurement, event } = measurementFor(code)
  const sponsor = sponsorId === undefined ? undefined : measurement.sponsors.find((item) => item.id === sponsorId)
  if (sponsorId !== undefined && !sponsor) throw new HttpError(404, "협찬을 찾을 수 없어요. 화면을 새로 고쳐 주세요.")
  return { measurement, event, sponsor }
}

async function countAtVenue(req: Request, side: ChatSide, sponsorId: string | undefined) {
  const { measurement, event, sponsor } = findShare(String(req.params.code), sponsorId)
  const kind = methodKinds.find((item) => item === req.body?.method)
  if (!kind || !isVenueKind(kind)) throw new HttpError(404, "알 수 없는 협찬 확인 방식이에요.")
  const method = activeMethodsOf(measurement, sponsor).find((item) => item.kind === kind)
  if (!method) {
    throw new HttpError(409, "이 협찬은 이 방식으로 확인하지 않아요. 임시 전자 계약서가 확정됐는지 확인해 주세요.")
  }
  if (!confirmsAt(method, side)) throw new HttpError(403, "이 방식은 상대 쪽 현장 화면에서 확인해요.")
  const metric = venueMetrics[kind]
  assertOpen(getDatabase(), measurement, event, metric)
  const amount = parseAmount(kind, req.body?.amount)
  if ((sponsor ?? measurement).metrics[metric] + amount < 0) throw new HttpError(409, "되돌릴 기록이 없어요.")
  const entry = recordMetric(measurement, metric, sponsor, amount)
  await saveDatabase()
  return { entry, share: venueShare(measurement, sponsor, side) }
}

checkInRouter.post("/:code/staff/count", async (req, res) => {
  res.json(await recordAtVenue(req, "brand"))
})

checkInRouter.post("/:code/group/count", async (req, res) => {
  res.json(await recordAtVenue(req, "group"))
})
