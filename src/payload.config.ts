import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import { mcpPlugin } from '@payloadcms/plugin-mcp'
import { es } from '@payloadcms/translations/languages/es'
import { en } from '@payloadcms/translations/languages/en'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Clients } from './collections/Clients'
import { Media } from './collections/Media'
import { Barbers } from './collections/Barbers'
import { Services } from './collections/Services'
import { DaysOff } from './collections/DaysOff'
import { Appointments } from './collections/Appointments'
import { LandingPage } from './globals/LandingPage'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  i18n: {
    supportedLanguages: { es, en },
    fallbackLanguage: 'es', // Default language
  },
  collections: [
    Users,
    Clients,
    Media,
    Barbers,
    Services,
    DaysOff,
    Appointments,
  ],
  globals: [
    LandingPage,
  ],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
  }),
  sharp,
  plugins: [
    s3Storage({
      collections: {
        media: {
          prefix: 'barbers',
        },
      },
      bucket: process.env.S3_BUCKET || 'barbershop-media',
      config: {
        forcePathStyle: true,
        region: process.env.S3_REGION || 'us-east-1',
        endpoint: process.env.S3_ENDPOINT || 'http://127.0.0.1:9002',
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID || 'minioadmin',
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || 'minioadmin',
        },
      },
    }),
    mcpPlugin({
      collections: {
        users: { enabled: true },
        clients: { enabled: true },
        media: { enabled: true },
        barbers: { enabled: true },
        services: { enabled: true },
        'days-off': { enabled: true },
        appointments: { enabled: true },
      },
      globals: {
        'landing-page': { enabled: true },
      },
    }),
  ],
})
