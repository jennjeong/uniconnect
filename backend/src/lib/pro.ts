import { prices, sell, shiftLaterPeriods } from "./billing.js"
import { addDays, koreanDay, todayInKorea } from "./dates.js"
import { HttpError } from "./errors.js"
import { isPro, localUntil, proUntil } from "./plan.js"
import { isDemoAccount } from "./reviews.js"
import type { Account, Database } from "../types.js"

// Growth(이전 이름 캠퍼스 파트너스, 데이터의 `pro`)는 판매를 마쳤다(2026-12). 이미 낸
// 기간과 운영자나 친구 초대가 준 기간에는 1:1 섭외 요청과 PARTNERS 마크가 남는다. 협찬
// 제안의 월 한도는 없앴다. 이 값은 지난 화면과의 호환을 위해 한도 없음(null)을 뜻한다.
export const freeOffersPerMonth = null

// 파트너가 한국 달마다 보낼 수 있는 1:1 섭외 요청. 운영자에게 가는 문의로
// 자기 종류 아래 쌓인다.
export const partnerRequestsPerMonth = 2
export const partnerRequestCategory = "파트너스 섭외 요청"

const koreanMonth = (at: string) => koreanDay(at).slice(0, 7)

// 브랜드가 이번 달에 보낸 제안. 보낸 순간 한 건으로 세고, 거둔 제안도 빼지
// 않는다(상대에게는 이미 메일이 갔다). 카운터가 생기기 전에 보낸 제안은 남은
// 기록으로 센다.
export function offersThisMonth(database: Database, accountId: string) {
  const month = todayInKorea().slice(0, 7)
  const live = database.offers.filter((offer) => offer.fromAccountId === accountId && koreanMonth(offer.createdAt) === month).length
  const sent = database.accounts.find((item) => item.id === accountId)?.offersSent
  return Math.max(live, sent?.month === month ? sent.count : 0)
}

// 브랜드가 제안 하나를 보냈다.
export function countOffer(account: Account) {
  const month = todayInKorea().slice(0, 7)
  const count = account.offersSent?.month === month ? account.offersSent.count : 0
  account.offersSent = { month, count: count + 1 }
}

// 파트너가 이번 한국 달에 보낸 1:1 섭외 요청.
export const partnerRequestsThisMonth = (database: Database, accountId: string) =>
  database.inquiries.filter(
    (inquiry) =>
      inquiry.accountId === accountId &&
      inquiry.category === partnerRequestCategory &&
      koreanMonth(inquiry.createdAt) === todayInKorea().slice(0, 7),
  ).length

// 페이지가 보여 주는 계정의 플랜.
export function planOf(database: Database, account: Account) {
  const until = proUntil(database, account.id)
  return {
    pro: until !== null,
    until,
    localUntil: localUntil(database, account.id),
    offersThisMonth: offersThisMonth(database, account.id),
    freeOffers: freeOffersPerMonth,
    partnerRequestsLeft: until ? Math.max(0, partnerRequestsPerMonth - partnerRequestsThisMonth(database, account.id)) : 0,
  }
}

sell("pro", {
  targetless: true,
  quote(database, account) {
    // 2026-12 요금 개편으로 판매를 마쳤다. 협찬 제안은 누구나 제한 없이 보내고, 브랜드가
    // 내는 것은 행사 운영권과 캠퍼스 캠페인 운영비뿐이다. 이미 낸 기간과 운영자가 준 기간은
    // 그대로 쓰고, 결제 기록과 환불도 그대로 처리한다.
    void database
    void account
    throw new HttpError(410, "Growth는 더 이상 팔지 않아요. 협찬 제안은 요금 없이 제한 없이 보낼 수 있어요.")
  },
  // 결제됨: 내일부터, 또는 이미 낸 일수 뒤로 30일 더한다.
  fulfil(database, payment) {
    const until = proUntil(database, payment.accountId)
    const from = until ? addDays(until, 1) : todayInKorea()
    payment.periodEnd = addDays(from, prices.proDays - 1)
    payment.periodDays = prices.proDays
  },
  // 환불됨: 그 뒤의 기간이 환불한 기간의 일수만큼 앞당겨진다. 운영자가 준 기간은
  // 30일이 아닐 수 있다.
  revoke(database, payment) {
    shiftLaterPeriods(database, payment, payment.periodDays ?? prices.proDays)
  },
})


