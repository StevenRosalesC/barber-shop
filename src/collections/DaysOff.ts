import type { CollectionConfig } from 'payload'
import { isAdmin, isPublicRead } from '@/access'

export const DaysOff: CollectionConfig = {
  slug: 'days-off',
  labels: {
    singular: {
      es: 'Día Libre',
      en: 'Day Off',
    },
    plural: {
      es: 'Días Libres',
      en: 'Days Off',
    },
  },
  admin: {
    useAsTitle: 'date',
    defaultColumns: ['barber', 'date', 'reason'],
  },
  access: {
    read: isPublicRead,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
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
    },
    {
      name: 'date',
      type: 'date',
      required: true,
      label: {
        es: 'Fecha libre',
        en: 'Date off',
      },
      admin: {
        date: {
          pickerAppearance: 'dayOnly',
          displayFormat: 'yyyy-MM-dd',
        },
      },
    },
    {
      name: 'reason',
      type: 'text',
      label: {
        es: 'Motivo (ej. Vacaciones, Asunto personal)',
        en: 'Reason (e.g. Vacation, Personal matter)',
      },
    },
  ],
}
