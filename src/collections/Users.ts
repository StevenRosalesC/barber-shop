import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminPanelUser } from '@/access'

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
  access: {
    admin: isAdminPanelUser,
    read: isAdmin,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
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
