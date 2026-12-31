import { createHash } from 'crypto'

// xp_ledger.source_id is a uuid, but mission ids look like "2026-12-31-chat".
// The same mission always gives the same uuid, so the ledger's unique index
// rejects a second claim.
export function missionRewardId(missionId: string) {
  const hex = createHash('sha256').update(`daily_mission:${missionId}`).digest('hex')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-5${hex.slice(13, 16)}-8${hex.slice(17, 20)}-${hex.slice(20, 32)}`
}
