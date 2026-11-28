import type { CollectionConfig } from 'payload'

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
    defaultColumns: ['name', 'phone', 'email', 'createdAt'],
  },
  access: {
    // Public creation allowed for booking flow upserts; read/update/delete restricted to admin
    read: ({ req: { user } }) => Boolean(user),
    create: () => true,
    update: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => Boolean(user),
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
