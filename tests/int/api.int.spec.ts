import { getPayload, Payload } from 'payload'
import config from '@/payload.config'

import { describe, it, beforeAll, expect } from 'vitest'

let payload: Payload

describe('API', () => {
  beforeAll(async () => {
    const payloadConfig = await config
    payload = await getPayload({ config: payloadConfig })
  })

  it('fetches users', async () => {
    const users = await payload.find({
      collection: 'users',
    })
    expect(users).toBeDefined()
  })

  it('fetches business-info global', async () => {
    const businessInfo = await payload.findGlobal({
      slug: 'business-info',
    })
    expect(businessInfo).toBeDefined()
    expect(businessInfo.brandName).toBeDefined()
  })

  it('credits exactly one loyalty stamp only when an appointment is marked completed', async () => {
    const [barbersRes, servicesRes] = await Promise.all([
      payload.find({ collection: 'barbers', limit: 1 }),
      payload.find({ collection: 'services', limit: 1 }),
    ])

    if (barbersRes.docs.length === 0 || servicesRes.docs.length === 0) {
      return
    }

    const uniqueEmail = `loyalty-test-${Date.now()}@example.com`
    const client = await payload.create({
      collection: 'clients',
      overrideAccess: true,
      data: {
        name: 'Test Loyalty Client',
        email: uniqueEmail,
        phone: '0991234567',
      },
    })

    let appointmentId: number | string | null = null

    try {
      expect(client.loyaltyToken).toBeTruthy()
      expect(client.loyaltyStamps || 0).toBe(0)

      // 1. Booking (confirmed) must NOT credit a stamp
      const appointment = await payload.create({
        collection: 'appointments',
        overrideAccess: true,
        data: {
          client: client.id,
          barber: barbersRes.docs[0].id,
          service: servicesRes.docs[0].id,
          startTime: new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString(),
          status: 'confirmed',
        },
      })
      appointmentId = appointment.id

      const afterBooking = await payload.findByID({
        collection: 'clients',
        id: client.id,
        overrideAccess: true,
      })
      expect(afterBooking.loyaltyStamps || 0).toBe(0)

      // 2. Marking completed credits +1 stamp and +1 total visit
      const completedAppt = await payload.update({
        collection: 'appointments',
        id: appointment.id,
        overrideAccess: true,
        data: { status: 'completed' },
      })
      expect(completedAppt.status).toBe('completed')

      const afterComplete = await payload.findByID({
        collection: 'clients',
        id: client.id,
        overrideAccess: true,
      })
      expect(afterComplete.loyaltyStamps).toBe(1)
      expect(afterComplete.loyaltyTotalVisits).toBe(1)

      // 3. Updating the already-completed appointment must NOT double-credit
      await payload.update({
        collection: 'appointments',
        id: appointment.id,
        overrideAccess: true,
        data: { notes: 'Updated after completion' },
      })

      const afterSecondUpdate = await payload.findByID({
        collection: 'clients',
        id: client.id,
        overrideAccess: true,
      })
      expect(afterSecondUpdate.loyaltyStamps).toBe(1)
      expect(afterSecondUpdate.loyaltyTotalVisits).toBe(1)
    } finally {
      if (appointmentId) {
        await payload.delete({
          collection: 'appointments',
          id: appointmentId,
          overrideAccess: true,
        })
      }
      await payload.delete({
        collection: 'clients',
        id: client.id,
        overrideAccess: true,
      })
    }
  })

  it('blocks unauthenticated access to appointments and clients collections', async () => {
    await expect(
      payload.find({
        collection: 'appointments',
        overrideAccess: false,
      }),
    ).rejects.toThrow()

    await expect(
      payload.find({
        collection: 'clients',
        overrideAccess: false,
      }),
    ).rejects.toThrow()

    await expect(
      payload.create({
        collection: 'clients',
        overrideAccess: false,
        data: {
          name: 'Unauthorized User',
          email: `unauth-${Date.now()}@example.com`,
          phone: '0990000000',
        },
      }),
    ).rejects.toThrow()
  })

  it('cascades deletion of appointments when deleting a client profile (right to erasure)', async () => {
    const [barbersRes, servicesRes] = await Promise.all([
      payload.find({ collection: 'barbers', limit: 1 }),
      payload.find({ collection: 'services', limit: 1 }),
    ])

    if (barbersRes.docs.length === 0 || servicesRes.docs.length === 0) {
      return
    }

    const client = await payload.create({
      collection: 'clients',
      overrideAccess: true,
      data: {
        name: 'Erasure Test Client',
        email: `erasure-test-${Date.now()}@example.com`,
        phone: '0991112223',
        privacyAcceptedAt: new Date().toISOString(),
      },
    })

    const appointment = await payload.create({
      collection: 'appointments',
      overrideAccess: true,
      data: {
        client: client.id,
        barber: barbersRes.docs[0].id,
        service: servicesRes.docs[0].id,
        startTime: new Date(Date.now() + 96 * 60 * 60 * 1000).toISOString(),
        status: 'confirmed',
      },
    })

    // Deleting the client directly should cascade-delete linked appointments
    await payload.delete({
      collection: 'clients',
      id: client.id,
      overrideAccess: true,
    })

    const remainingAppts = await payload.find({
      collection: 'appointments',
      overrideAccess: true,
      where: {
        id: { equals: appointment.id },
      },
    })
    expect(remainingAppts.totalDocs).toBe(0)
  })
})
