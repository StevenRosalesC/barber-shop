import { APIError, type CollectionConfig } from 'payload'
import { isAdmin, isAdminPanelUser } from '@/access'
import { isProtectedDemoUserEmail } from '@/lib/demo'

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
  hooks: {
    beforeChange: [
      ({ data, operation, originalDoc, context }) => {
        if (context?.allowDemoReset || operation !== 'update') {
          return data
        }

        if (isProtectedDemoUserEmail(originalDoc?.email)) {
          const nextEmail = typeof data?.email === 'string' ? data.email.trim().toLowerCase() : undefined
          const currentEmail =
            typeof originalDoc?.email === 'string' ? originalDoc.email.trim().toLowerCase() : undefined
          const emailChanged = nextEmail !== undefined && nextEmail !== currentEmail
          const passwordChanged = typeof data?.password === 'string' && data.password.length > 0
          const roleChanged = data?.role !== undefined && data.role !== originalDoc?.role

          if (emailChanged || passwordChanged || roleChanged) {
            throw new APIError(
              'No se puede modificar el correo, la contraseña ni el rol de la cuenta demo.',
              403,
            )
          }
        }

        return data
      },
    ],
    beforeDelete: [
      async ({ id, req, context }) => {
        if (context?.allowDemoReset) return

        const existingUser = await req.payload
          .findByID({
            collection: 'users',
            id,
            depth: 0,
            overrideAccess: true,
            req,
          })
          .catch(() => null)

        if (isProtectedDemoUserEmail(existingUser?.email)) {
          throw new APIError('No se puede eliminar la cuenta del usuario demo.', 403)
        }
      },
    ],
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
