import type { CollectionConfig } from 'payload'
import { isAdmin, isPublicRead } from '@/access'

export const Barbers: CollectionConfig = {
  slug: 'barbers',
  labels: {
    singular: {
      es: 'Barbero',
      en: 'Barber',
    },
    plural: {
      es: 'Barberos',
      en: 'Barbers',
    },
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'active', 'createdAt'],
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
        es: 'Nombre completo',
        en: 'Full name',
      },
    },
    {
      name: 'photo',
      type: 'upload',
      relationTo: 'media',
      label: {
        es: 'Foto de perfil',
        en: 'Profile photo',
      },
    },
    {
      name: 'bio',
      type: 'textarea',
      label: {
        es: 'Biografía / Especialidad',
        en: 'Bio / Specialty',
      },
    },
    {
      name: 'active',
      type: 'checkbox',
      defaultValue: true,
      label: {
        es: 'Barbero activo (visible en el wizard de reservas)',
        en: 'Active barber (visible in booking wizard)',
      },
    },
    {
      name: 'workingHours',
      type: 'array',
      label: {
        es: 'Horario semanal de trabajo',
        en: 'Weekly working hours',
      },
      defaultValue: [
        { day: 'monday', enabled: true, start: '09:00', end: '19:00' },
        { day: 'tuesday', enabled: true, start: '09:00', end: '19:00' },
        { day: 'wednesday', enabled: true, start: '09:00', end: '19:00' },
        { day: 'thursday', enabled: true, start: '09:00', end: '19:00' },
        { day: 'friday', enabled: true, start: '09:00', end: '19:00' },
        { day: 'saturday', enabled: true, start: '09:00', end: '18:00' },
        { day: 'sunday', enabled: false, start: '10:00', end: '14:00' },
      ],
      fields: [
        {
          name: 'day',
          type: 'select',
          required: true,
          label: {
            es: 'Día',
            en: 'Day',
          },
          options: [
            { label: { es: 'Lunes', en: 'Monday' }, value: 'monday' },
            { label: { es: 'Martes', en: 'Tuesday' }, value: 'tuesday' },
            { label: { es: 'Miércoles', en: 'Wednesday' }, value: 'wednesday' },
            { label: { es: 'Jueves', en: 'Thursday' }, value: 'thursday' },
            { label: { es: 'Viernes', en: 'Friday' }, value: 'friday' },
            { label: { es: 'Sábado', en: 'Saturday' }, value: 'saturday' },
            { label: { es: 'Domingo', en: 'Sunday' }, value: 'sunday' },
          ],
        },
        {
          name: 'enabled',
          type: 'checkbox',
          defaultValue: true,
          label: {
            es: 'Trabaja este día',
            en: 'Works this day',
          },
        },
        {
          type: 'row',
          fields: [
            {
              name: 'start',
              type: 'text',
              defaultValue: '09:00',
              required: true,
              label: {
                es: 'Hora inicio (HH:MM)',
                en: 'Start time (HH:MM)',
              },
              admin: {
                width: '50%',
              },
            },
            {
              name: 'end',
              type: 'text',
              defaultValue: '19:00',
              required: true,
              label: {
                es: 'Hora fin (HH:MM)',
                en: 'End time (HH:MM)',
              },
              admin: {
                width: '50%',
              },
            },
          ],
        },
      ],
    },
  ],
}
