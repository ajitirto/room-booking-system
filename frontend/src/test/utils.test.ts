import { describe, expect, it } from 'vitest'
import { formatTime, localInputToUtc, toLocalInputValue } from '../lib/utils'

describe('date utils', () => {
  it('formats time from ISO string', () => {
    expect(formatTime('2026-08-07T10:00:00Z')).toMatch(/^\d{2}[.:]\d{2}$/)
  })

  it('converts local datetime-local value to UTC ISO', () => {
    const utc = localInputToUtc('2026-08-07T10:00')
    // Timezone-agnostic: must be the ISO of the same instant
    expect(utc).toBe(new Date('2026-08-07T10:00').toISOString())
  })

  it('round-trips local input value', () => {
    const iso = '2026-08-07T10:00:00.000Z'
    const d = new Date(iso)
    const pad = (n: number) => String(n).padStart(2, '0')
    const expected = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
    expect(toLocalInputValue(iso)).toBe(expected)
  })
})
