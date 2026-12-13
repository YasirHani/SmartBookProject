// Unit test: geofencing distance check (Haversine formula)
import { describe, it, expect } from 'vitest'
import { validateLocation } from '../backend/module3'

const shop = { latitude: 24.7136, longitude: 46.6753, allowed_distance: 100 }

describe('validateLocation', () => {
  it('allows a customer inside the allowed distance', () => {
    // about 55 m north of the shop
    expect(validateLocation(shop, 24.7141, 46.6753).allowed).toBe(true)
  })

  it('blocks a customer outside the allowed distance', () => {
    // about 1.1 km north of the shop
    const result = validateLocation(shop, 24.7236, 46.6753)
    expect(result.allowed).toBe(false)
    expect(result.msg).toContain('1112')
  })
})
