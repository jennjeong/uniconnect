import { getDatabase, retryConflicts, saveDatabase } from "../store.js"
import { disputeFolder, disputesOf } from "./disputes.js"
import { photos } from "./photos.js"

// 보관 기간(keepUntil)이 지난 분쟁을 지우고 지운 건수를 돌려준다. 지울 것이 없으면 저장하지
// 않는다. 증빙 폴더를 먼저 지운다. 기록부터 지우면, 증빙을 지우다 실패했을 때 다음 실행이 그
// 분쟁을 찾지 못해 증빙만 보관 기간을 넘겨 남는다. 지우는 일은 다시 해도 같다. 크론(routes/cron.ts)과 오래 떠 있는 서버(index.ts)가 부른다.
export async function purgeDisputes(now = new Date()) {
  const gone = await retryConflicts(async () => {
    const database = getDatabase()
    const expired = disputesOf(database).filter((dispute) => dispute.keepUntil && dispute.keepUntil <= now.toISOString())
    if (expired.length === 0) return []
    const ids = new Set(expired.map((dispute) => dispute.id))
    const folders = expired.map((dispute) => disputeFolder(dispute.id))
    await photos().removeAll(folders)
    // 다시 읽는다. 증빙을 지우는 동안 데이터를 새로 읽었을 수 있다.
    const fresh = getDatabase()
    fresh.disputes = disputesOf(fresh).filter((dispute) => !ids.has(dispute.id))
    await saveDatabase()
    return folders
  })
  return gone.length
}
