import { config } from "../config.js"
import type { Payment } from "../types.js"
import { acceptedProposal, agreementShare, contractState, passPaid, sponsoredEvent } from "./agreements.js"
import { prices, sell } from "./billing.js"
import { todayInKorea } from "./dates.js"
import { HttpError } from "./errors.js"
import { isDemoAccount } from "./reviews.js"

// 행사 운영권(협찬 한 건 19,000원, 부가세 별도): 매장이나 브랜드가 협찬이 확정된 뒤(양쪽이
// 계약서를 확인한 뒤) 행사가 시작하기 전에 골라서 산다. 사면 그 협찬의 QR 연동 쿠폰, 매장
// 직원의 사용 확인, 상세 성과 리포트를 쓴다. 사지 않아도 협찬은 그대로이며 조건은 두 쪽이
// 직접 합의하고 이행한다. 판매는 `config.operationPassOnSale`로 연다. 연 뒤에 양쪽이 확인한
// 계약서의 몫에 `passLocked`가 붙고(lib/agreements.ts confirmAgreement), 결제하면 풀린다.
// 공용 데모 계정은 운영권 없이 써 본다.

// 계약서의 몫을 잠그거나 푼다. 학생 행사에서는 브랜드의 몫, 브랜드 캠페인에서는 측정 자체다.
export function setPassLock(database: Parameters<typeof agreementShare>[0], proposalId: string, locked: boolean) {
  const proposal = acceptedProposal(database, proposalId)
  const share = proposal && agreementShare(database, proposal)
  if (!share) return
  const target = share.sponsor ?? share.measurement
  if (locked) target.passLocked = true
  else delete target.passLocked
}

sell("pass", {
  quote(database, account, targetId) {
    if (!config.operationPassOnSale) throw new HttpError(404, "판매하지 않는 상품이에요.")
    if (account.role !== "브랜드") throw new HttpError(403, "행사 운영권은 매장·브랜드 계정이 결제해요.")
    const proposal = acceptedProposal(database, targetId)
    if (!proposal || proposal.brand.account?.id !== account.id) throw new HttpError(404, "계약서를 찾을 수 없어요.")
    if (proposal.canceled) throw new HttpError(409, "취소된 협찬이에요.")
    if (isDemoAccount(database, account)) throw new HttpError(409, "데모 계정은 운영권 없이 써 볼 수 있어요.")
    const accounts = { group: Boolean(proposal.group.account), brand: true }
    if (contractState(database, proposal.id, accounts) !== "confirmed") {
      throw new HttpError(409, "양쪽이 계약서를 확인한 뒤에 운영권을 살 수 있어요.")
    }
    const event = sponsoredEvent(database, proposal)?.event
    if (!event || event.date <= todayInKorea()) throw new HttpError(409, "행사가 시작하기 전에만 운영권을 살 수 있어요.")
    if (passPaid(database, proposal.id)) throw new HttpError(409, "이 협찬의 운영권을 이미 샀어요.")
    return { amount: prices.operationPass, orderName: `행사 운영권 · ${proposal.eventName}` }
  },
  // 결제됨: 쿠폰, 매장 방문 확인, 상세 리포트를 연다.
  fulfil(database, payment: Payment) {
    setPassLock(database, payment.targetId, false)
  },
  // 환불됨: 다시 잠근다. 판매를 닫은 뒤라도 산 것을 돌려받았으니 같다.
  revoke(database, payment) {
    setPassLock(database, payment.targetId, true)
  },
})
