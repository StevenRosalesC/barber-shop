import type { CollectionConfig } from 'payload'
import { generateLoyaltyToken } from '@/lib/loyalty'

export const Clients: CollectionConfig = {
  slug: 'clients',
  labels: {
    singular: {
      es: 'Cliente',
      en: 'Client',
    },
    plural: {
      es: 'Clientes',
      en: 'Clients',
    },
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'phone', 'email', 'loyaltyStamps', 'loyaltyTotalVisits', 'createdAt'],
  },
  access: {
    // Restricted to authenticated staff; public booking upserts run through validated server route
    read: ({ req: { user } }) => Boolean(user),
    create: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => Boolean(user),
  },
  hooks: {
    beforeValidate: [
      ({ data, operation }) => {
        if (!data) return data

        // Ensure every client gets a unique private loyalty card token
        if (operation === 'create' && !data.loyaltyToken) {
          data.loyaltyToken = generateLoyaltyToken()
        }

        return data
      },
    ],
    beforeChange: [
      ({ data, operation, req }) => {
        if (!data) return data

        // Prevent unauthenticated public requests from spoofing loyalty balances on create
        if (operation === 'create' && !req.user) {
          data.loyaltyStamps = 0
          data.loyaltyTotalVisits = 0
          data.loyaltyRewardsRedeemed = 0
          data.loyaltyToken = generateLoyaltyToken()
        }

        return data
      },
    ],
    beforeDelete: [
      async ({ id, req }) => {
        // Right to erasure: delete all appointments linked to this client before removing the profile
        await req.payload.delete({
          collection: 'appointments',
          where: {
            client: { equals: id },
          },
          overrideAccess: true,
          req,
        })
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      label: {
        es: 'Nombre completo',
        en: 'Full name',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'email',
          type: 'email',
          required: true,
          unique: true,
          label: {
            es: 'Correo electrónico',
            en: 'Email address',
          },
          admin: {
            width: '50%',
          },
        },
        {
          name: 'phone',
          type: 'text',
          required: true,
          label: {
            es: 'Teléfono / WhatsApp',
            en: 'Phone / WhatsApp',
          },
          admin: {
            width: '50%',
          },
        },
      ],
    },
    {
      type: 'collapsible',
      label: {
        es: 'Tarjeta de Fidelidad',
        en: 'Loyalty Card',
      },
      admin: {
        initCollapsed: false,
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'loyaltyStamps',
              type: 'number',
              defaultValue: 0,
              min: 0,
              label: {
                es: 'Sellos actuales',
                en: 'Current stamps',
              },
              admin: {
                width: '33%',
                description: {
                  es: 'Se suma +1 automáticamente al marcar una cita como Completada.',
                  en: 'Automatically increments by 1 when an appointment is marked Completed.',
                },
              },
            },
            {
              name: 'loyaltyTotalVisits',
              type: 'number',
              defaultValue: 0,
              min: 0,
              label: {
                es: 'Visitas completadas (histórico)',
                en: 'Lifetime completed visits',
              },
              admin: {
                width: '33%',
              },
            },
            {
              name: 'loyaltyRewardsRedeemed',
              type: 'number',
              defaultValue: 0,
              min: 0,
              label: {
                es: 'Recompensas canjeadas',
                en: 'Rewards redeemed',
              },
              admin: {
                width: '34%',
              },
            },
          ],
        },
        {
          name: 'loyaltyToken',
          type: 'text',
          unique: true,
          index: true,
          label: {
            es: 'Token de Tarjeta Digital',
            en: 'Digital Card Token',
          },
          admin: {
            readOnly: true,
            description: {
              es: 'Identificador único para acceder a la tarjeta en /fidelidad/<token>.',
              en: 'Unique token used to view the loyalty card at /fidelidad/<token>.',
            },
          },
        },
      ],
    },
    {
      name: 'privacyAcceptedAt',
      type: 'date',
      label: {
        es: 'Consentimiento de privacidad aceptado el',
        en: 'Privacy policy accepted at',
      },
      admin: {
        readOnly: true,
        date: {
          pickerAppearance: 'dayAndTime',
        },
        description: {
          es: 'Fecha y hora en que el cliente aceptó la Política de Privacidad al reservar.',
          en: 'Timestamp recorded when the client accepted the Privacy Policy during booking.',
        },
      },
    },
    {
      name: 'internalNotes',
      type: 'textarea',
      label: {
        es: 'Notas internas (preferencias del cliente, estilo de corte, etc.)',
        en: 'Internal notes (client preferences, cut style, etc.)',
      },
      admin: {
        description: {
          es: 'Solo visible para el personal de la barbería',
          en: 'Only visible to barbershop staff',
        },
      },
    },
  ],
}
