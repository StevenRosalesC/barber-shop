import { getPayload } from 'payload'
import config from '@/payload.config'
import { NextRequest, NextResponse } from 'next/server'
import { calculateAvailableSlots, zonedTimeToUtc, DEFAULT_BUSINESS_TIMEZONE } from '@/lib/availability'
import { sendBookingEmails } from '@/lib/email'
import { generateLoyaltyToken, getLoyaltyCardUrl, getLoyaltyConfig } from '@/lib/loyalty'
import type { BusinessInfo } from '@/types/landing'

const BUSINESS_TIMEZONE = process.env.NEXT_PUBLIC_BUSINESS_TIMEZONE || DEFAULT_BUSINESS_TIMEZONE

async function checkBarberAvailability(
  payload: any,
  barber: any,
  service: any,
  date: string,
  time: string,
  timeZone: string
): Promise<boolean> {
  const startOfDay = `${date}T00:00:00.000Z`
  const endOfDay = `${date}T23:59:59.999Z`

  // 1. Check days-off for this barber on this date
  const daysOffRes = await payload.find({
    collection: 'days-off',
    where: {
      and: [
        { barber: { equals: barber.id } },
        { date: { greater_than_equal: startOfDay, less_than_equal: endOfDay } },
      ],
    },
    limit: 1,
  })

  if (daysOffRes.totalDocs > 0) return false

  // 2. Query appointments for this barber around this calendar day
  const queryBufferStart = new Date(new Date(startOfDay).getTime() - 14 * 60 * 60 * 1000).toISOString()
  const queryBufferEnd = new Date(new Date(endOfDay).getTime() + 14 * 60 * 60 * 1000).toISOString()

  const apptsRes = await payload.find({
    collection: 'appointments',
    overrideAccess: true,
    where: {
      and: [
        { barber: { equals: barber.id } },
        { status: { not_equals: 'cancelled' } },
        { startTime: { greater_than_equal: queryBufferStart, less_than_equal: queryBufferEnd } },
      ],
    },
    limit: 100,
  })

  const availableSlots = calculateAvailableSlots({
    date,
    serviceDuration: service.duration,
    timeZone,
    workingHours: (barber.workingHours as any) || [],
    daysOffDates: [],
    existingAppointments: apptsRes.docs.map((a: any) => ({
      startTime: a.startTime,
      endTime: a.endTime,
    })),
    now: new Date(),
  })

  return availableSlots.includes(time)
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      serviceId,
      barberId,
      date,
      time,
      clientName,
      clientEmail,
      clientPhone,
      notes,
      privacyAccepted,
    } = body

    // 1. Validation
    if (!serviceId || !date || !time || !clientName || !clientEmail || !clientPhone) {
      return NextResponse.json(
        { error: 'Todos los campos obligatorios deben completarse (servicio, fecha, hora, nombre, email, teléfono).' },
        { status: 400 }
      )
    }

    if (privacyAccepted !== true) {
      return NextResponse.json(
        { error: 'Debes aceptar la Política de Privacidad para completar tu reserva.' },
        { status: 400 }
      )
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json({ error: 'La fecha debe tener formato YYYY-MM-DD.' }, { status: 400 })
    }

    if (!/^\d{2}:\d{2}$/.test(time)) {
      return NextResponse.json({ error: 'La hora debe tener formato HH:MM.' }, { status: 400 })
    }

    const payloadConfig = await config
    const payload = await getPayload({ config: payloadConfig })

    // 2. Fetch service
    const service = await payload.findByID({
      collection: 'services',
      id: serviceId,
    })

    if (!service || !service.active) {
      return NextResponse.json({ error: 'El servicio seleccionado no está disponible.' }, { status: 404 })
    }

    // 3. Resolve and validate Barber availability
    let targetBarber: any = null

    if (barberId && barberId !== 'any') {
      targetBarber = await payload.findByID({
        collection: 'barbers',
        id: barberId,
      })
      if (!targetBarber || !targetBarber.active) {
        return NextResponse.json({ error: 'El barbero seleccionado no está disponible.' }, { status: 404 })
      }

      const isAvailable = await checkBarberAvailability(
        payload,
        targetBarber,
        service,
        date,
        time,
        BUSINESS_TIMEZONE
      )

      if (!isAvailable) {
        return NextResponse.json(
          { error: 'El horario seleccionado ya no está disponible con este barbero. Por favor elige otro horario.' },
          { status: 409 }
        )
      }
    } else {
      // Find all active barbers and select the first one available at this slot
      const barbersRes = await payload.find({
        collection: 'barbers',
        where: { active: { equals: true } },
        limit: 10,
      })

      if (barbersRes.totalDocs === 0) {
        return NextResponse.json({ error: 'No hay barberos activos disponibles.' }, { status: 404 })
      }

      for (const barber of barbersRes.docs) {
        const isAvailable = await checkBarberAvailability(
          payload,
          barber,
          service,
          date,
          time,
          BUSINESS_TIMEZONE
        )

        if (isAvailable) {
          targetBarber = barber
          break
        }
      }

      if (!targetBarber) {
        return NextResponse.json(
          { error: 'No hay barberos disponibles en el horario seleccionado. Por favor elige otro horario.' },
          { status: 409 }
        )
      }
    }

    // 4. Construct startTime ISO date in business timezone
    const startDateObj = zonedTimeToUtc(date, time, BUSINESS_TIMEZONE)
    const startTimeISO = startDateObj.toISOString()

    // 5. Upsert client in 'clients' collection
    const consentTimestamp = new Date().toISOString()
    let clientDoc: any = null
    const existingClientRes = await payload.find({
      collection: 'clients',
      where: { email: { equals: clientEmail.trim().toLowerCase() } },
      limit: 1,
      overrideAccess: true,
    })

    if (existingClientRes.totalDocs > 0) {
      clientDoc = existingClientRes.docs[0]
      const updates: Record<string, unknown> = {
        privacyAcceptedAt: consentTimestamp,
      }
      if (clientPhone && clientDoc.phone !== clientPhone.trim()) {
        updates.phone = clientPhone.trim()
        updates.name = clientName.trim()
      }
      if (!clientDoc.loyaltyToken) {
        updates.loyaltyToken = generateLoyaltyToken()
      }
      clientDoc = await payload.update({
        collection: 'clients',
        id: clientDoc.id,
        overrideAccess: true,
        data: updates,
      })
    } else {
      clientDoc = await payload.create({
        collection: 'clients',
        overrideAccess: true,
        data: {
          name: clientName.trim(),
          email: clientEmail.trim().toLowerCase(),
          phone: clientPhone.trim(),
          loyaltyToken: generateLoyaltyToken(),
          privacyAcceptedAt: consentTimestamp,
        },
      })
    }

    // 6. Create appointment and load business info for loyalty + emails
    const [appointmentDoc, businessData] = await Promise.all([
      payload.create({
        collection: 'appointments',
        overrideAccess: true,
        data: {
          client: clientDoc.id,
          barber: targetBarber.id,
          service: service.id,
          startTime: startTimeISO,
          status: 'confirmed',
          notes: notes ? String(notes).trim() : undefined,
        },
      }),
      payload
        .findGlobal({
          slug: 'business-info',
          depth: 0,
        })
        .catch(() => null),
    ])

    const businessInfo = (businessData as unknown as BusinessInfo) || null
    const loyaltyConfig = getLoyaltyConfig(businessInfo)
    const loyaltyToken = clientDoc.loyaltyToken || ''
    const loyaltyCardUrl = loyaltyToken ? getLoyaltyCardUrl(loyaltyToken) : undefined

    const loyaltyPayload =
      loyaltyConfig.enabled && loyaltyToken
        ? {
            enabled: true,
            token: loyaltyToken,
            cardUrl: loyaltyCardUrl,
            cardPath: `/fidelidad/${loyaltyToken}`,
            stamps: clientDoc.loyaltyStamps || 0,
            stampsGoal: loyaltyConfig.stampsGoal,
            rewardTitle: loyaltyConfig.rewardTitle,
            rewardDescription: loyaltyConfig.rewardDescription,
            totalVisits: clientDoc.loyaltyTotalVisits || 0,
            rewardsRedeemed: clientDoc.loyaltyRewardsRedeemed || 0,
          }
        : null

    // 7. Dispatch booking emails (Client confirmation + Barber notification)
    sendBookingEmails({
      payload,
      brandName: businessInfo?.brandName || undefined,
      businessAddress: businessInfo?.address || undefined,
      clientName: clientDoc.name,
      clientEmail: clientDoc.email,
      clientPhone: clientDoc.phone,
      barberName: targetBarber.name,
      barberEmail: targetBarber.email,
      serviceName: service.name,
      servicePrice: service.price,
      serviceDuration: service.duration,
      date,
      time,
      notes: notes ? String(notes).trim() : undefined,
      loyalty: loyaltyPayload
        ? {
            stamps: loyaltyPayload.stamps,
            stampsGoal: loyaltyPayload.stampsGoal,
            rewardTitle: loyaltyPayload.rewardTitle,
            cardUrl: loyaltyPayload.cardUrl || '',
          }
        : undefined,
    }).catch((err) => console.error('Error dispatching booking emails:', err))

    return NextResponse.json(
      {
        success: true,
        appointment: {
          id: appointmentDoc.id,
          service: {
            id: service.id,
            name: service.name,
            price: service.price,
            duration: service.duration,
          },
          barber: {
            id: targetBarber.id,
            name: targetBarber.name,
          },
          client: {
            id: clientDoc.id,
            name: clientDoc.name,
            email: clientDoc.email,
            phone: clientDoc.phone,
          },
          date,
          time,
          startTime: appointmentDoc.startTime,
          endTime: appointmentDoc.endTime,
          loyalty: loyaltyPayload,
        },
      },
      {
        headers: {
          'Cache-Control': 'no-store',
        },
      },
    )
  } catch (error: any) {
    console.error('Error creating appointment:', error)

    // Handle PostgreSQL unique constraint collision (code 23505)
    if (error?.code === '23505' || String(error?.message).includes('unique_barber_appointment_slot')) {
      return NextResponse.json(
        { error: 'El horario seleccionado acaba de ser reservado por otro cliente. Por favor elige otro horario.' },
        { status: 409 }
      )
    }

    return NextResponse.json(
      { error: error?.message || 'Error interno al procesar la reserva.' },
      { status: 500 }
    )
  }
}
