import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: {
    singular: {
      es: 'Usuario',
      en: 'User',
    },
    plural: {
      es: 'Usuarios',
      en: 'Users',
    },
  },
  admin: {
    useAsTitle: 'email',
  },
  auth: true,
  fields: [
    {
      name: 'role',
      type: 'select',
      defaultValue: 'admin',
      required: true,
      label: {
        es: 'Rol',
        en: 'Role',
      },
      options: [
        {
          label: {
            es: 'Administrador',
            en: 'Administrator',
          },
          value: 'admin',
        },
      ],
    },
  ],
}
