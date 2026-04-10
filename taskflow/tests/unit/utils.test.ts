import { describe, it, expect } from 'vitest'
import { isOverdue, getInitials } from '@/lib/utils'

describe('isOverdue', () => {
  it('returns true for a past date', () => {
    expect(isOverdue('2020-01-01')).toBe(true)
  })
  it('returns false for a future date', () => {
    // A future date in 2099
    expect(isOverdue('2099-01-01')).toBe(false)
  })
  it('returns false for null', () => {
    expect(isOverdue(null)).toBe(false)
  })
})

describe('getInitials', () => {
  it('returns initials for full name', () => {
    expect(getInitials('John Doe')).toBe('JD')
  })
})
