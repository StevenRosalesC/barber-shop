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
    useAsTitle: 'id',
    defaultColumns: ['client', 'barber', 'service', 'startTime', 'status'],
  },
  access: {
    read: () => true,
    create: () => true, // Clients can create appointments through booking wizard
    update: ({ req: { user } }) => Boolean(user), // Admin only
    delete: ({ req: { user } }) => Boolean(user), // Admin only
  },
  hooks: {
    beforeChange: [
      async ({ data, req }) => {
        // Automatically calculate endTime based on service duration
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
  ],
}
