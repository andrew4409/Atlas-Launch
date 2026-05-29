import { describe, it, expect } from 'vitest'
import { checkItineraryGenerationLimit, checkItineraryRefinementLimit } from '../rate-limit'

// Rate limit tests require a real DB connection so we only run integration assertions
// when DATABASE_URL is available. Without it, we just validate the module exports.

describe('rate-limit module', () => {
  it('exports checkItineraryGenerationLimit as a function', () => {
    expect(typeof checkItineraryGenerationLimit).toBe('function')
  })

  it('exports checkItineraryRefinementLimit as a function', () => {
    expect(typeof checkItineraryRefinementLimit).toBe('function')
  })
})

// Integration tests: only run when DATABASE_URL is present (CI or local with DB)
const hasDb = !!process.env.DATABASE_URL
const describeIntegration = hasDb ? describe : describe.skip

describeIntegration('rate-limit integration (requires DB)', () => {
  it('allows a user with no itineraries today', async () => {
    // Use a UUID that will never have itineraries
    const result = await checkItineraryGenerationLimit('00000000-0000-0000-0000-000000000001')
    expect(result.allowed).toBe(true)
  })

  it('allows refinement for a user with no refinements today', async () => {
    const result = await checkItineraryRefinementLimit('00000000-0000-0000-0000-000000000001')
    expect(result.allowed).toBe(true)
  })
})
