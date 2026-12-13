// Integration test: booking logic (module2) with geofencing (module3).
// Firebase is mocked, so no real database is needed.
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { getDoc, getDocs, addDoc } from 'firebase/firestore'
import { requestBooking } from '../backend/module2'

vi.mock('../firebase-config', () => ({ db: {} }))
vi.mock('firebase/firestore', () => ({
  doc: vi.fn(), collection: vi.fn(), query: vi.fn(), where: vi.fn(),
  getDoc: vi.fn(), getDocs: vi.fn(), addDoc: vi.fn(), updateDoc: vi.fn(),
  serverTimestamp: vi.fn(), onSnapshot: vi.fn(),
}))

const shop = {
  is_open: true, status: 'Approved',
  latitude: 24.7136, longitude: 46.6753, allowed_distance: 100,
}

describe('requestBooking with geofencing', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getDoc.mockResolvedValue({ data: () => shop })
    // first query: no previous booking; second query: no numbers yet
    getDocs.mockResolvedValue({ empty: true, forEach: () => {} })
  })

  it('creates a booking for a nearby customer', async () => {
    await expect(requestBooking('shop1', 'user1', 24.7136, 46.6753)).resolves.toBe(1)
    expect(addDoc).toHaveBeenCalledTimes(1)
  })

  it('rejects a customer who is too far away', async () => {
    await expect(requestBooking('shop1', 'user1', 24.7236, 46.6753)).rejects.toThrow()
    expect(addDoc).not.toHaveBeenCalled()
  })
})
