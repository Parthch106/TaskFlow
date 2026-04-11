import { describe, it, expect } from 'vitest'
import { createFeedbackSchema } from '../../src/lib/validations'

describe('Tactical Feedback Schema Validation', () => {
  it('should accept a standard v4 UUID as recipient_id', () => {
    const validData = {
      recipient_id: '550e8400-e29b-41d4-a716-446655440000',
      feedback_type: 'WEEKLY',
      rating: 5,
      comments: 'Excellent performance in sectors A and B.'
    }
    const result = createFeedbackSchema.safeParse(validData)
    expect(result.success).toBe(true)
  })

  it('should accept a "Tactical Seed" UUID (e.g. all 4s)', () => {
    const tacticalData = {
      recipient_id: '44444444-4444-4444-4444-444444444444',
      feedback_type: 'PROJECT',
      rating: 4,
      comments: 'Seed data validated.'
    }
    const result = createFeedbackSchema.safeParse(tacticalData)
    expect(result.success).toBe(true)
  })

  it('should reject a non-UUID string format', () => {
    const invalidData = {
      recipient_id: 'not-a-uuid',
      feedback_type: 'WEEKLY',
      rating: 5,
      comments: 'Should fail.'
    }
    const result = createFeedbackSchema.safeParse(invalidData)
    expect(result.success).toBe(false)
    if (!result.success) {
      const fieldErrors = result.error.flatten().fieldErrors;
      expect(fieldErrors.recipient_id?.[0]).toContain('Tactical Error')
    }
  })

  it('should reject ratings outside the 1-5 range', () => {
    const invalidRating = {
      recipient_id: '44444444-4444-4444-4444-444444444444',
      feedback_type: 'WEEKLY',
      rating: 6,
      comments: 'Invalid rating.'
    }
    const result = createFeedbackSchema.safeParse(invalidRating)
    expect(result.success).toBe(false)
  })

  it('should require a non-empty comments field', () => {
    const emptyComment = {
      recipient_id: '44444444-4444-4444-4444-444444444444',
      feedback_type: 'WEEKLY',
      rating: 3,
      comments: ''
    }
    const result = createFeedbackSchema.safeParse(emptyComment)
    expect(result.success).toBe(false)
  })
})
