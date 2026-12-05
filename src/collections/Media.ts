import type { CollectionConfig } from 'payload'
import { isAdmin, isPublicRead } from '@/access'

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    read: isPublicRead,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
  ],
  upload: true,
}
