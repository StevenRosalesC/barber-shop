import { getPayload } from 'payload'
import config from '@/payload.config'
import { NextRequest, NextResponse } from 'next/server'
import { calculateAvailableSlots, DEFAULT_BUSINESS_TIMEZONE } from '@/lib/availability'

const BUSINESS_TIMEZONE = process.env.NEXT_PUBLIC_BUSINESS_TIMEZONE || DEFAULT_BUSINESS_TIMEZONE

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const barberId = searchParams.get('barberId')
    const serviceId = searchParams.get('serviceId')
    const date = searchParams.get('date') // "YYYY-MM-DD" in business timezone

    // Validate required query parameters
    if (!barberId || !serviceId || !date) {
      return NextResponse.json(
        {
          error: 'Missing required parameters: barberId, serviceId and date (YYYY-MM-DD)',
        },
        { status: 400 }
      )
    }

    // Validate date format YYYY-MM-DD
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json(
        { error: 'Date must follow YYYY-MM-DD format' },
        { status: 400 }
      )
    }

    const payload = await getPayload({ config })

    // 1. Fetch barber profile and working hours
    const barber = await payload.findByID({
      collection: 'barbers',
      id: barberId,
    })

    if (!barber || !barber.active) {
      return NextResponse.json({ error: 'Barber not found or inactive' }, { status: 404 })
    }

    // 2. Fetch service duration and details
    const service = await payload.findByID({
      collection: 'services',
      id: serviceId,
    })

    if (!service || !service.active) {
      return NextResponse.json({ error: 'Service not found or inactive' }, { status: 404 })
    }

    // 3. Check if barber has an active day-off on this date
    // Note: Day-off dates are stored as dayOnly strings / UTC ISO
    const startOfDay = `${date}T00:00:00.000Z`
    const endOfDay = `${date}T23:59:59.999Z`

    const daysOffResult = await payload.find({
      collection: 'days-off',
      where: {
        and: [
          {
            barber: {
              equals: barberId,
            },
          },
          {
            date: {
              greater_than_equal: startOfDay,
              less_than_equal: endOfDay,
            },
          },
        ],
      },
      limit: 1,
    })

    const isDayOff = daysOffResult.totalDocs > 0
    if (isDayOff) {
      return NextResponse.json({
        date,
        timeZone: BUSINESS_TIMEZONE,
        barberId,
        serviceId,
        availableSlots: [],
        message: 'Barber has a scheduled day off on this date',
      })
    }

    // 4. Query active appointments for the barber spanning this calendar window
    // Buffer query by +/- 14 hours to cover any international timezone offset safely
    const queryBufferStart = new Date(new Date(startOfDay).getTime() - 14 * 60 * 60 * 1000).toISOString()
    const queryBufferEnd = new Date(new Date(endOfDay).getTime() + 14 * 60 * 60 * 1000).toISOString()

    const appointmentsResult = await payload.find({
      collection: 'appointments',
      overrideAccess: true,
      where: {
        and: [
          {
            barber: {
              equals: barberId,
            },
          },
          {
            status: {
              not_equals: 'cancelled',
            },
          },
          {
            startTime: {
              greater_than_equal: queryBufferStart,
              less_than_equal: queryBufferEnd,
            },
          },
        ],
      },
      limit: 100,
    })

    const existingAppointments = appointmentsResult.docs.map((doc) => ({
      startTime: doc.startTime,
      endTime: doc.endTime || doc.startTime,
    }))

    // 5. Calculate available slots using pure utility with strict business timezone conversion
    const availableSlots = calculateAvailableSlots({
      date,
      serviceDuration: service.duration,
      timeZone: BUSINESS_TIMEZONE,
      workingHours: barber.workingHours,
      daysOffDates: [],
      existingAppointments,
      slotInterval: 15,
      now: new Date(),
    })

    return NextResponse.json(
      {
        date,
        timeZone: BUSINESS_TIMEZONE,
        barber: {
          id: barber.id,
          name: barber.name,
        },
        service: {
          id: service.id,
          name: service.name,
          duration: service.duration,
          price: service.price,
        },
        availableSlots,
      },
      {
        headers: {
          'Cache-Control': 'no-store',
        },
      },
    )
  } catch (error) {
    console.error('Error calculating availability:', error)
    return NextResponse.json(
      { error: 'Internal server error while calculating availability' },
      { status: 500 }
    )
  }
}
