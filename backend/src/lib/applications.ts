import { randomUUID } from "node:crypto"

import { HttpError } from "./errors.js"
import { parsePdf, parsePhoto, photos, sentName } from "./photos.js"
import { text } from "./validation.js"
import type { Application, Database } from "../types.js"

// 운영자가 세기 전에 확인하는 가입(/admin의 가입 승인): 회사 이메일이 없는
// 가게 주인이 내는 사업 서류, 공동 관리자가 내는 재직 증빙, 학생단체가 내는
// 대표자 재학 증명과 소속 증빙(lib/groupCheck.ts). 운영자가
// 승인하기 전에는 아무것도 생기지 않는다. 계정이나 공동 관리자는 통째로
// 여기서 기다리고 이메일은 사용 중으로 친다. 서류는 결정이 나면 지운다.
export const applicationsOf = (database: Database) => (database.applications ??= [])

export const applicationFolder = (id: string) => `application-${id}`

export const applicationFor = (database: Database, email: string) =>
  applicationsOf(database).find((application) => application.email === email && !application.linkAccountId)

// 보낸 그대로의 서류: 줄인 사진이나 2MB 이하 PDF와 그 이름. 오류는 빠진 것을
// 말해 준다.
export function parseDocument(input: unknown, missing: string) {
  const body = (input ?? {}) as { file?: unknown; name?: unknown }
  const parsed = parsePhoto(body.file) ?? parsePdf(body.file)
  if (!parsed) throw new HttpError(400, missing)
  return { file: parsed.name, bytes: parsed.bytes, name: sentName(text(body.name), parsed.name, "서류") }
}

// 서류를 보관하고 신청을 더한다. 저장이 실패하면 서류도 지우고 신청은
// 데이터와 함께 되돌린다.
export async function holdApplication(
  database: Database,
  save: () => Promise<void>,
  document: ReturnType<typeof parseDocument>,
  fields: Omit<Application, "id" | "document" | "membership" | "requestedAt">,
  membership?: ReturnType<typeof parseDocument>,
) {
  const id = randomUUID()
  // 서류를 보관하기 전에 신청부터 남긴다. 그래야 동시에 온 요청이 중복 확인을
  // 지나지 못한다.
  const held: Application = {
    ...fields,
    id,
    document: { file: document.file, name: document.name, size: document.bytes.length },
    ...(membership ? { membership: { file: membership.file, name: membership.name, size: membership.bytes.length } } : {}),
    requestedAt: new Date().toISOString(),
  }
  applicationsOf(database).push(held)
  try {
    await photos().put(applicationFolder(id), document.file, document.bytes)
    if (membership) await photos().put(applicationFolder(id), membership.file, membership.bytes)
    // 서류를 올리는 동안 데이터를 새로 읽었으면 위에서 남긴 신청이 없다. 그대로 저장하면
    // 받았다고 답하고 신청은 사라진다.
    if (!applicationsOf(database).some((application) => application.id === id)) applicationsOf(database).push(held)
    await save()
  } catch (error) {
    const held = applicationsOf(database)
    const index = held.findIndex((application) => application.id === id)
    if (index >= 0) held.splice(index, 1)
    await photos().removeAll([applicationFolder(id)])
    throw error
  }
}
