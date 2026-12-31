import { describe, expect, it } from 'vitest'
import { missionRewardId } from '@/lib/mission-reward-id'

describe('missionRewardId', () => {
  it('returns a uuid the ledger accepts', () => {
    expect(missionRewardId('2026-12-31-chat')).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-8[0-9a-f]{3}-[0-9a-f]{12}$/)
  })

  it('is stable for one mission and different for another day or type', () => {
    const id = missionRewardId('2026-12-31-chat')
    expect(missionRewardId('2026-12-31-chat')).toBe(id)
    expect(missionRewardId('2027-01-01-chat')).not.toBe(id)
    expect(missionRewardId('2026-12-31-phrases')).not.toBe(id)
  })
})
