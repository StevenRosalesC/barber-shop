import type { CollectionConfig } from 'payload'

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
    useAsTitle: 'clientName',
    defaultColumns: ['clientName', 'barber', 'service', 'startTime', 'status', 'clientPhone'],
  },
  access: {
    read: () => true,
    create: () => true,
    update: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => Boolean(user),
  },
  hooks: {
    beforeChange: [
      async ({ data, req }) => {
        if (data.startTime && data.service) {
          const serviceId = typeof data.service === 'object' ? data.service.id : data.service

          const service = await req.payload.findByID({
            collection: 'services',
            id: serviceId,
          })

          if (service && service.duration) {
            const startDate = new Date(data.startTime)
            data.endTime = new Date(startDate.getTime() + service.duration * 60 * 1000).toISOString()
          }
        }
        return data
      },
    ],
  },
  fields: [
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
      type: 'row',
      fields: [
        {
          name: 'clientName',
          type: 'text',
          required: true,
          label: {
            es: 'Nombre del cliente',
            en: 'Client name',
          },
          admin: {
            width: '33%',
          },
        },
        {
          name: 'clientEmail',
          type: 'email',
          required: true,
          label: {
            es: 'Correo electrónico',
            en: 'Email address',
          },
          admin: {
            width: '33%',
          },
        },
        {
          name: 'clientPhone',
          type: 'text',
          required: true,
          label: {
            es: 'Teléfono / WhatsApp',
            en: 'Phone / WhatsApp',
          },
          admin: {
            width: '34%',
          },
        },
      ],
    },
    {
      name: 'notes',
      type: 'textarea',
      label: {
        es: 'Notas adicionales del cliente',
        en: 'Additional client notes',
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
  ],
}
