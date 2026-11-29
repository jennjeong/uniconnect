import { t } from "../i18n"
import { dDayLabel, formatDateTime, formatDay, todayIso } from "../lib/date"
import { preEventCheck } from "../lib/preEventCheck"
import type { Agreement, ChatSide } from "../types"

type Action = { who: "me" | "them" | "both"; text: string; href?: string }

// 계약서 맨 위: 지금 상태, 누가 무엇을 해야 하는지, 기한. 긴 조항과 당사자 정보보다
// 먼저 보인다. 상태는 서버가 준 계약서(양쪽 확인, 할 일)에서만 읽는다.
export function AgreementStatus({ agreement }: { agreement: Agreement }) {
  const side = agreement.side
  const other: ChatSide = side === "group" ? "brand" : "group"
  const otherMember = agreement[other].member
  const canceled = agreement.cancel?.canceledAt
  const mine = agreement.confirmed[side]
  const theirs = agreement.confirmed[other]
  const confirmed = Boolean(mine && (theirs || !otherMember))
  const left = (who: ChatSide) => agreement.items.filter((item) => item.side === who && !item.doneAt).length

  const headline = canceled
    ? t("취소된 협찬이에요. 기록으로만 남아요.")
    : confirmed
      ? t("협찬이 확정됐어요.")
      : !mine
        ? t("내 확인이 필요해요.")
        : t("상대의 확인을 기다려요.")
  const tone = canceled ? "canceled" : confirmed ? "done" : !mine ? "todo" : "waiting"

  // 취소 요청에 답할 쪽, 행사 전 점검, 후기. 확정된 뒤 남은 일이 없으면 그렇게 말한다.
  const cancelAsked = !canceled && agreement.cancel ? agreement.cancel.by : undefined
  const check = confirmed ? preEventCheck(agreement) : null
  const checkDue = check !== null && check.days <= 7 && check.items.some((item) => item.state !== "ok")
  const reviewDue = confirmed && agreement.review.open && agreement.review.canWrite && !agreement.review.mine
  const actions: Action[] = canceled
    ? []
    : [
        ...(cancelAsked && cancelAsked !== side
          ? [
              {
                who: "me" as const,
                text: agreement.eventOver
                  ? t("행사가 끝나 상대의 협찬 취소 요청은 거절만 할 수 있어요.")
                  : t("상대가 협찬 취소를 요청했어요. 동의하거나 거절해 주세요."),
                href: "#agreement-cancel-title",
              },
            ]
          : []),
        ...(cancelAsked === side && agreement.eventOver
          ? [{ who: "me" as const, text: t("행사가 끝나 협찬을 취소할 수 없어요. 취소 요청을 거둬 주세요."), href: "#agreement-cancel-title" }]
          : cancelAsked === side && otherMember
            ? [{ who: "them" as const, text: t("상대가 취소 요청에 답해야 해요.") }]
            : []),
        ...(!mine
          ? [
              {
                who: "me" as const,
                text: t("조건을 읽고 계약서를 확인해 주세요."),
                href: "#agreement-confirm",
              },
            ]
          : []),
        ...(otherMember && !theirs ? [{ who: "them" as const, text: t("상대가 계약서를 확인해야 해요.") }] : []),
        ...(!otherMember ? [{ who: "them" as const, text: t("상대가 아직 uniconnect에 가입하지 않았어요. 연락처로 직접 알려 주세요.") }] : []),
        ...(confirmed && left(side) > 0
          ? [{ who: "me" as const, text: t("내 할 일 {count}개가 남았어요.", { count: left(side) }), href: "#agreement-items" }]
          : []),
        ...(confirmed && left(other) > 0 ? [{ who: "them" as const, text: t("상대의 할 일 {count}개가 남았어요.", { count: left(other) }) }] : []),
        ...(checkDue
          ? [{ who: "me" as const, text: t("행사가 {dday}예요. 행사 전 점검을 확인해 주세요.", { dday: dDayLabel(agreement.eventDate) }), href: "#agreement-precheck-title" }]
          : []),
        ...(reviewDue ? [{ who: "me" as const, text: t("행사가 끝났다면 상대에게 후기를 남겨 주세요."), href: "#agreement-review-title" }] : []),
      ]
  const allDone = confirmed && !canceled && !cancelAsked && actions.length === 0

  // 협찬의 네 단계 중 지금 어디인지: 제안 수락은 계약서가 생긴 것으로 지났고, 양쪽 확인,
  // 행사 준비(행사 날까지), 성과 · 후기 순이다.
  const stages = [t("제안 수락"), t("계약서 확인"), t("행사 준비"), t("성과 · 후기")]
  const stage = !confirmed ? 1 : agreement.eventDate && agreement.eventDate >= todayIso() ? 2 : 3
  const deliverBy = agreement.terms?.deliverBy
  return (
    <section aria-label={t("계약 상태")} className={`agreement-status ${tone}`}>
      <p className="agreement-status-line">
        <strong>{headline}</strong>
        {confirmed && !canceled && mine && (
          <small>{t("{date} 확인", { date: formatDateTime(theirs && theirs > mine ? theirs : mine) })}</small>
        )}
      </p>
      {!canceled && (
        <p className="agreement-stage">
          <span>{t("{step}/{total}단계 · {name}", { step: stage + 1, total: stages.length, name: stages[stage] })}</span>
          <span>{t("마지막 변경 {date}", { date: formatDateTime(agreement.updatedAt) })}</span>
        </p>
      )}
      {allDone && <p className="field-hint">{t("지금 남은 할 일이 없어요.")}</p>}
      {actions.length > 0 && (
        <ul className="agreement-actions-list">
          {actions.map((action) => (
            <li key={action.text}>
              <span className={`who ${action.who}`}>
                {action.who === "me" ? t("나") : action.who === "them" ? t("상대") : t("양쪽")}
              </span>
              {action.href ? <a href={action.href}>{action.text}</a> : <span>{action.text}</span>}
            </li>
          ))}
        </ul>
      )}
      <dl className="agreement-deadlines">
        {deliverBy && (
          <div>
            <dt>{t("전달 기한")}</dt>
            <dd>
              {formatDay(deliverBy)} <em>{dDayLabel(deliverBy)}</em>
            </dd>
          </div>
        )}
        {agreement.eventDate && (
          <div>
            <dt>{t("행사")}</dt>
            <dd>
              {formatDay(agreement.eventDate)} <em>{dDayLabel(agreement.eventDate)}</em>
            </dd>
          </div>
        )}
      </dl>
    </section>
  )
}
