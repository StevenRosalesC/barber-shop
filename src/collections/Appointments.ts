import type { CollectionConfig } from 'payload'
import { generateLoyaltyToken, getLoyaltyCardUrl, getLoyaltyConfig } from '@/lib/loyalty'
import { sendVisitCompletedEmail } from '@/lib/email'
import { getSiteUrl } from '@/lib/seo'
import type { BusinessInfo } from '@/types/landing'

export const Appointments: CollectionConfig = {
  slug: 'appointments',
  labels: {
    singular: {
      es: 'Cita',
      en: 'Appointment',
    },
    plural: {
      es: 'Citas',
      en: 'Appointments',
    },
  },
  admin: {
    useAsTitle: 'id',
    defaultColumns: ['client', 'barber', 'service', 'startTime', 'status'],
  },
  access: {
    // Restricted to authenticated staff; public booking and availability use validated server routes
    read: ({ req: { user } }) => Boolean(user),
    create: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => Boolean(user),
  },
  hooks: {
    beforeChange: [
      async ({ data, operation, req }) => {
        // Prevent unauthenticated public booking requests from spoofing loyalty credit state
        if (operation === 'create' && !req.user) {
          data.loyaltyCredited = false
        }

        // Automatically calculate endTime based on service duration
        if (data.startTime && data.service) {
          const serviceId = typeof data.service === 'object' ? data.service.id : data.service

          const service = await req.payload.findByID({
            collection: 'services',
            id: serviceId,
            req,
          })

          if (service && service.duration) {
            const startDate = new Date(data.startTime)
            data.endTime = new Date(startDate.getTime() + service.duration * 60 * 1000).toISOString()
          }
        }
        return data
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, req, context }) => {
        if (context?.skipLoyaltyHook) return doc
        if (doc.status !== 'completed' || doc.loyaltyCredited) return doc

        try {
          const businessData = await req.payload.findGlobal({
            slug: 'business-info',
            depth: 0,
            req,
          })

          const businessInfo = (businessData as unknown as BusinessInfo) || null
          const loyaltyConfig = getLoyaltyConfig(businessInfo)

          const clientId =
            typeof doc.client === 'object' && doc.client !== null ? doc.client.id : doc.client
          if (!clientId) return doc

          const clientDoc = await req.payload.findByID({
            collection: 'clients',
            id: clientId,
            overrideAccess: true,
            req,
          })

          if (!clientDoc) return doc

          let updatedStamps = clientDoc.loyaltyStamps || 0
          let updatedTotalVisits = clientDoc.loyaltyTotalVisits || 0
          const rewardsRedeemed = clientDoc.loyaltyRewardsRedeemed || 0
          const loyaltyToken = clientDoc.loyaltyToken || generateLoyaltyToken()

          if (loyaltyConfig.enabled) {
            updatedStamps += 1
            updatedTotalVisits += 1

            await req.payload.update({
              collection: 'clients',
              id: clientId,
              overrideAccess: true,
              req,
              data: {
                loyaltyStamps: updatedStamps,
                loyaltyTotalVisits: updatedTotalVisits,
                loyaltyToken,
              },
            })

            await req.payload.update({
              collection: 'appointments',
              id: doc.id,
              overrideAccess: true,
              req,
              context: {
                ...context,
                skipLoyaltyHook: true,
              },
              data: {
                loyaltyCredited: true,
              },
            })
          } else if (previousDoc?.status === 'completed') {
            return doc
          }

          // Resolve service & barber names for the thank-you email
          let serviceName: string | undefined
          if (typeof doc.service === 'object' && doc.service !== null && 'name' in doc.service) {
            serviceName = String(doc.service.name)
          } else if (doc.service) {
            const serviceDoc = await req.payload
              .findByID({
                collection: 'services',
                id: doc.service,
                depth: 0,
                req,
              })
              .catch(() => null)
            serviceName = serviceDoc?.name
          }

          let barberName: string | undefined
          if (typeof doc.barber === 'object' && doc.barber !== null && 'name' in doc.barber) {
            barberName = String(doc.barber.name)
          } else if (doc.barber) {
            const barberDoc = await req.payload
              .findByID({
                collection: 'barbers',
                id: doc.barber,
                depth: 0,
                req,
              })
              .catch(() => null)
            barberName = barberDoc?.name
          }

          // Send thank-you + loyalty card email asynchronously (skip SMTP during automated Vitest runs)
          if (clientDoc.email && !process.env.VITEST) {
            const siteUrl = getSiteUrl()
            sendVisitCompletedEmail({
              payload: req.payload,
              brandName: businessInfo?.brandName || undefined,
              clientName: clientDoc.name,
              clientEmail: clientDoc.email,
              serviceName,
              barberName,
              bookingUrl: `${siteUrl}/booking`,
              googleReviewUrl: businessInfo?.googleReviewUrl || businessInfo?.googleMapsUrl,
              loyalty: loyaltyConfig.enabled
                ? {
                    stamps: updatedStamps,
                    stampsGoal: loyaltyConfig.stampsGoal,
                    rewardTitle: loyaltyConfig.rewardTitle,
                    rewardDescription: loyaltyConfig.rewardDescription,
                    totalVisits: updatedTotalVisits,
                    rewardsRedeemed,
                    cardUrl: getLoyaltyCardUrl(loyaltyToken, siteUrl),
                  }
                : null,
            }).catch((err) =>
              req.payload.logger.error({ err }, 'Failed to dispatch visit completed email'),
            )
          }
        } catch (err) {
          req.payload.logger.error({ err }, 'Failed to process completed appointment loyalty flow')
        }

        return doc
      },
    ],
  },
  fields: [
    {
      name: 'client',
      type: 'relationship',
      relationTo: 'clients',
      required: true,
      label: {
        es: 'Cliente',
        en: 'Client',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'barber',
          type: 'relationship',
          relationTo: 'barbers',
          required: true,
          label: {
            es: 'Barbero',
            en: 'Barber',
          },
          admin: {
            width: '50%',
          },
        },
        {
          name: 'service',
          type: 'relationship',
          relationTo: 'services',
          required: true,
          label: {
            es: 'Servicio',
            en: 'Service',
          },
          admin: {
            width: '50%',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'startTime',
          type: 'date',
          required: true,
          label: {
            es: 'Hora de inicio',
            en: 'Start time',
          },
          admin: {
            date: {
              pickerAppearance: 'dayAndTime',
              timeIntervals: 15,
            },
            width: '50%',
          },
        },
        {
          name: 'endTime',
          type: 'date',
          label: {
            es: 'Hora de finalización (calculada automáticamente)',
            en: 'End time (calculated automatically)',
          },
          admin: {
            readOnly: true,
            date: {
              pickerAppearance: 'dayAndTime',
            },
            width: '50%',
          },
        },
      ],
    },
    {
      name: 'notes',
      type: 'textarea',
      label: {
        es: 'Notas de la reserva (indicadas por el cliente)',
        en: 'Booking notes (client notes)',
      },
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'confirmed',
      required: true,
      label: {
        es: 'Estado de la reserva',
        en: 'Booking status',
      },
      options: [
        { label: { es: 'Confirmada', en: 'Confirmed' }, value: 'confirmed' },
        { label: { es: 'Pendiente', en: 'Pending' }, value: 'pending' },
        { label: { es: 'Cancelada', en: 'Cancelled' }, value: 'cancelled' },
        { label: { es: 'Completada', en: 'Completed' }, value: 'completed' },
      ],
    },
    {
      name: 'reminderSent',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'Indica si ya se envió el recordatorio de 10 minutos previos',
      },
    },
    {
      name: 'loyaltyCredited',
      type: 'checkbox',
      defaultValue: false,
      label: {
        es: 'Sello de fidelidad acreditado',
        en: 'Loyalty stamp credited',
      },
      admin: {
        readOnly: true,
        description: {
          es: 'Se marca automáticamente cuando esta cita completada suma +1 sello al cliente.',
          en: 'Automatically checked once this completed appointment credits +1 stamp to the client.',
        },
      },
    },
  ],
}
