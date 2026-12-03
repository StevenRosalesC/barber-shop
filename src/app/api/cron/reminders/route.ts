import { getPayload } from 'payload'
import config from '@/payload.config'
import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization')
    const cronSecret = process.env.CRON_SECRET

    // Fail closed in production if CRON_SECRET is missing or does not match
    if (process.env.NODE_ENV === 'production') {
      if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      }
    }

    const payloadConfig = await config
    const payload = await getPayload({ config: payloadConfig })

    const now = new Date()
    // Window: appointments starting within the next 15 minutes
    const windowStart = now.toISOString()
    const windowEnd = new Date(now.getTime() + 15 * 60 * 1000).toISOString()

    const upcomingAppts = await payload.find({
      collection: 'appointments',
      overrideAccess: true,
      where: {
        and: [
          { status: { equals: 'confirmed' } },
          { reminderSent: { not_equals: true } },
          { startTime: { greater_than_equal: windowStart, less_than_equal: windowEnd } },
        ],
      },
      limit: 50,
    })

    const processed: (string | number)[] = []

    for (const appt of upcomingAppts.docs) {
      const barber = typeof appt.barber === 'object' ? appt.barber : await payload.findByID({ collection: 'barbers', id: String(appt.barber), overrideAccess: true })
      const client = typeof appt.client === 'object' ? appt.client : await payload.findByID({ collection: 'clients', id: String(appt.client), overrideAccess: true })
      const service = typeof appt.service === 'object' ? appt.service : await payload.findByID({ collection: 'services', id: String(appt.service), overrideAccess: true })

      const barberEmail = (barber as any)?.email || process.env.ADMIN_EMAIL || 'admin@barbershop.local'

      // Send 10-minute warning email
      await payload.sendEmail({
        to: barberEmail,
        subject: `⏰ Tu próximo turno es en 10 minutos: ${(client as any)?.name} — ${(service as any)?.name}`,
        html: `
          <div style="font-family: sans-serif; background-color: #131315; color: #f5f5f4; padding: 28px; border-radius: 8px;">
            <span style="display: inline-block; padding: 4px 8px; background: #ca8100; color: #000; font-size: 11px; font-weight: bold; text-transform: uppercase; border-radius: 2px;">Recordatorio 10 Minutos</span>
            <h2 style="margin: 12px 0 8px;">Hola ${(barber as any)?.name}, tu próximo cliente llega en 10 minutos</h2>
            <div style="background-color: #1c1b1d; padding: 16px; border-radius: 6px; margin: 16px 0; border: 1px solid #2b2926;">
              <p style="margin: 6px 0;"><strong>Cliente:</strong> ${(client as any)?.name}</p>
              <p style="margin: 6px 0;"><strong>Teléfono:</strong> ${(client as any)?.phone}</p>
              <p style="margin: 6px 0;"><strong>Servicio:</strong> ${(service as any)?.name}</p>
              ${appt.notes ? `<p style="margin: 6px 0;"><strong>Notas:</strong> ${appt.notes}</p>` : ''}
            </div>
            <p style="font-size: 12px; color: #78716c;">Ten el sillón y tus herramientas esterilizadas listas.</p>
          </div>
        `,
      })

      // Mark reminder as sent
      await payload.update({
        collection: 'appointments',
        id: appt.id,
        overrideAccess: true,
        data: {
          reminderSent: true,
        },
      })

      processed.push(appt.id)
    }

    return NextResponse.json({
      success: true,
      processedCount: processed.length,
      appointmentIds: processed,
    })
  } catch (error: any) {
    console.error('Error executing reminders cron:', error)
    return NextResponse.json({ error: error?.message || 'Internal server error' }, { status: 500 })
  }
}
