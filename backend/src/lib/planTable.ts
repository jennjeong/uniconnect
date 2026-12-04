import { config } from "../config.js"
import { prices, withVat } from "./billing.js"

// 공개 요금 표(`GET /api/billing/plans`). 로그인 전에도 읽으므로 계정 값은 없고, 표시
// 이름과 설명은 화면이 번역해 쓴다.
// - 기본 협찬: 추천, 직접 제안, 조건 확인, 협찬 확정까지 0원이다.
// - 행사 운영권: 협찬 한 건마다, 매장이나 브랜드가 협찬이 확정된 뒤 행사 전에 골라서 산다.
//   판매를 열기 전까지(`config.operationPassOnSale`) 준비 중으로 둔다.
// - 캠퍼스 캠페인: 캠퍼스 최대 3곳 한 회의 운영비 시작가다. 운영자가 견적을 쓰고, 범위가
//   정해질 때 계약금을, 리포트를 검수한 뒤 잔금을 낸다.
type PlanRow = {
  id: "basic" | "pass" | "campaign"
  // open: 쓸 수 있다. soon: 준비 중이다.
  status: "open" | "soon"
  // 부가세 전 가격이다. 캠페인은 시작가다.
  price: number
  priceWithVat: number
  // 가격의 단위: 협찬 한 건, 캠페인 한 회.
  per: "sponsorship" | "campaign" | null
  // 캠페인 한 회에 담는 캠퍼스 수다.
  campuses: number | null
  // 캠페인 운영비 중 계약금의 몫이다.
  depositRate: number | null
}

export const programCampuses = 3

export const planTable = () => ({
  vatRate: prices.vatRate,
  plans: [
    { id: "basic", status: "open", price: 0, priceWithVat: 0, per: null, campuses: null, depositRate: null },
    {
      id: "pass",
      status: config.operationPassOnSale ? "open" : "soon",
      price: prices.operationPass,
      priceWithVat: withVat(prices.operationPass),
      per: "sponsorship",
      campuses: null,
      depositRate: null,
    },
    {
      id: "campaign",
      status: "open",
      price: prices.programFrom,
      priceWithVat: withVat(prices.programFrom),
      per: "campaign",
      campuses: programCampuses,
      depositRate: prices.programDepositRate,
    },
  ] satisfies PlanRow[],
})
