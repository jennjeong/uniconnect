import { useEffect, useState } from "react"

import { api, errorMessage } from "../api"
import { Icon } from "../components/Icon"
import { PageIntro } from "../components/PageIntro"
import { Pill } from "../components/Pill"
import { t } from "../i18n"
import { fullWon } from "../lib/sponsorships"
import type { Account, PlanTable, PublicPlan } from "../types"

// 공개 요금 표. 금액은 서버(GET /api/billing/plans)의 값만 쓰고, 이름과 설명은 여기서 쓴다.
// 기본 협찬은 0원, 행사 운영권은 협찬 한 건마다, 캠퍼스 캠페인은 한 회의 운영비 시작가다.
// 준비 중인 운영권은 판매가 열리기 전까지 결제를 약속하지 않는다.
const planNames: Record<PublicPlan["id"], string> = {
  basic: "기본 협찬",
  pass: "행사 운영권",
  campaign: "캠퍼스 캠페인",
}

function planLines(plan: PublicPlan) {
  if (plan.id === "basic") {
    return [t("학생단체 · 브랜드 · 매장"), t("추천 · 직접 제안 · 조건 확인"), t("협찬이 확정돼도 수수료 없음")]
  }
  if (plan.id === "pass") {
    return [t("매장·브랜드가 협찬 확정 뒤 행사 전에 골라서 결제"), t("QR 연동 쿠폰 · 직원 사용 확인 · 상세 리포트")]
  }
  return [
    t("한 회에 캠퍼스 {count}곳까지 · 브랜드 결제", { count: plan.campuses ?? 3 }),
    t("섭외 · 조율 · 이행 검수 · 통합 리포트"),
    t("범위가 정해질 때 계약금, 리포트 검수 뒤 잔금"),
  ]
}

function planPrice(plan: PublicPlan) {
  if (plan.price === 0) return t("0원")
  if (plan.per === "sponsorship") return t("{price} / 건", { price: fullWon(plan.price) })
  return t("{price}부터 / 회", { price: fullWon(plan.price) })
}

export function PlansPage({
  account,
  visitor,
  onSignup,
  onOpenPrograms,
}: {
  account: Account | null
  visitor: boolean
  onSignup: () => void
  onOpenPrograms: () => void
}) {
  const [table, setTable] = useState<PlanTable>()
  const [failed, setFailed] = useState("")
  const brand = account?.role === "브랜드"

  useEffect(() => {
    let cancelled = false
    api.plans().then(
      (result) => {
        if (!cancelled) setTable(result)
      },
      (error: unknown) => {
        if (!cancelled) setFailed(errorMessage(error))
      },
    )
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <section className="page-view plans-view">
      <PageIntro
        description={t("협찬 매칭과 확정은 0원이에요. 필요할 때만 행사 운영권이나 캠퍼스 캠페인을 결제해요.")}
        eyebrow={t("요금")}
        title={t("요금 안내")}
      />
      {failed && <p className="field-hint">{failed}</p>}
      {!failed && !table && <p className="field-hint">{t("요금을 불러오고 있어요…")}</p>}
      {table && (
        <>
          <div className="plan-grid plans-table">
            {table.plans.map((plan) => {
              const className = ["plan-option", plan.status === "soon" && "soon"].filter(Boolean).join(" ")
              return (
                <article className={className} key={plan.id}>
                  <header>
                    <strong>{t(planNames[plan.id])}</strong>
                    {plan.status === "soon" && <em>{t("준비 중")}</em>}
                  </header>
                  <div className="plan-amount">
                    <span className="plan-price">{planPrice(plan)}</span>
                    {plan.price > 0 && <small>{t("부가세 포함 {price}", { price: fullWon(plan.priceWithVat) })}</small>}
                  </div>
                  <ul>
                    {planLines(plan).map((line) => (
                      <li key={line}>
                        <Icon name="check" size={14} />
                        {line}
                      </li>
                    ))}
                  </ul>
                  {plan.id === "basic" && visitor && (
                    <Pill onClick={onSignup} variant="primary">
                      {t("회원가입")}
                    </Pill>
                  )}
                  {plan.id === "campaign" && (brand || visitor) && (
                    <Pill onClick={brand ? onOpenPrograms : onSignup} variant="outline">
                      {brand ? t("캠페인 요청하기") : t("브랜드로 가입하기")}
                    </Pill>
                  )}
                </article>
              )
            })}
          </div>
          <ul className="plans-notes">
            <li>{t("금액은 부가세 별도예요. 결제할 때 {rate}%가 더해져요.", { rate: Math.round(table.vatRate * 100) })}</li>
            <li>{t("협찬 수수료와 별도 리포트비는 없어요.")}</li>
            <li>{t("행사 운영권은 양쪽이 계약서를 확인한 뒤 계약서 화면에서 결제해요. 사지 않아도 협찬은 그대로예요.")}</li>
            <li>{t("협찬금은 학생단체에, 현장 집행비는 집행 업체에 브랜드가 직접 지급해요. uniconnect는 맡아 두거나 대신 내지 않아요.")}</li>
            <li>{t("학생단체는 협찬 매칭을 무료로 써요.")}</li>
          </ul>
        </>
      )}
    </section>
  )
}
