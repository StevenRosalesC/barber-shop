import type { CollectionConfig } from 'payload'
import { isAdmin, isPublicRead } from '@/access'

export const Services: CollectionConfig = {
  slug: 'services',
  labels: {
    singular: {
      es: 'Servicio',
      en: 'Service',
    },
    plural: {
      es: 'Servicios',
      en: 'Services',
    },
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'duration', 'price', 'active', 'order'],
  },
  access: {
    read: isPublicRead,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      label: {
        es: 'Nombre del servicio',
        en: 'Service name',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'duration',
          type: 'number',
          required: true,
          defaultValue: 45,
          min: 5,
          label: {
            es: 'Duración (en minutos)',
            en: 'Duration (in minutes)',
          },
          admin: {
            width: '50%',
          },
        },
        {
          name: 'price',
          type: 'number',
          required: true,
          defaultValue: 15,
          min: 0,
          label: {
            es: 'Precio',
            en: 'Price',
          },
          admin: {
            width: '50%',
          },
        },
      ],
    },
    {
      name: 'description',
      type: 'textarea',
      label: {
        es: 'Descripción del servicio',
        en: 'Service description',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'active',
          type: 'checkbox',
          defaultValue: true,
          label: {
            es: 'Activo (visible en el wizard)',
            en: 'Active (visible in wizard)',
          },
          admin: {
            width: '50%',
          },
        },
        {
          name: 'order',
          type: 'number',
          defaultValue: 0,
          label: {
            es: 'Orden de aparición',
            en: 'Display order',
          },
          admin: {
            width: '50%',
          },
        },
      ],
    },
  ],
}
