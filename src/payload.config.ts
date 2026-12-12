import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import { mcpPlugin } from '@payloadcms/plugin-mcp'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { es } from '@payloadcms/translations/languages/es'
import { en } from '@payloadcms/translations/languages/en'
import path from 'path'
import { buildConfig, type EmailAdapter } from 'payload'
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
import { BusinessInfo } from './globals/BusinessInfo'
import { migrations } from './migrations'
import { resolvePayloadOrigins } from './lib/payloadOrigins'
import { isMcpEnabled } from './lib/mcp'
import { isDemoMode } from './lib/demo'
import { ensureDemoSeeded } from './lib/demoSeed'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)
const { serverURL, csrf, cors } = resolvePayloadOrigins()
const mcpEnabled = isMcpEnabled()
const demoMode = isDemoMode()

const demoEmailAdapter: EmailAdapter = ({ payload }) => ({
  name: 'demo-noop',
  defaultFromAddress: 'demo@barberos.local',
  defaultFromName: 'BarberOS Demo',
  sendEmail: async (message) => {
    payload.logger.info(
      { to: message.to, subject: message.subject },
      '[DEMO_MODE] Email suppressed',
    )
    return {
      accepted: [],
      rejected: [],
      messageId: 'demo-mode-suppressed',
    }
  },
})

export default buildConfig({
  serverURL,
  csrf,
  cors,
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      title: 'BarberOS',
      titleSuffix: ' — BarberOS',
      description: 'BarberOS — Panel de administración de citas, barberos y contenido.',
      defaultOGImageType: 'off',
      icons: [
        {
          rel: 'icon',
          type: 'image/svg+xml',
          url: '/barberos-icon.svg',
        },
      ],
    },
    components: {
      graphics: {
        Logo: '/components/admin/AdminLogo#AdminLogo',
        Icon: '/components/admin/AdminIcon#AdminIcon',
      },
      beforeLogin: ['/components/admin/BeforeLogin#BeforeLogin'],
      afterLogin: ['/components/admin/AfterLogin#AfterLogin'],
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
    BusinessInfo,
  ],
  email: demoMode
    ? demoEmailAdapter
    : nodemailerAdapter({
        defaultFromAddress:
          process.env.RESEND_DEFAULT_FROM || process.env.SMTP_FROM || 'citas@barbershop.local',
        defaultFromName:
          process.env.RESEND_DEFAULT_FROM_NAME ||
          process.env.SMTP_FROM_NAME ||
          'Limber Barbershop',
        transportOptions: process.env.RESEND_API_KEY
          ? {
              host: 'smtp.resend.com',
              port: 465,
              secure: true,
              auth: {
                user: 'resend',
                pass: process.env.RESEND_API_KEY,
              },
            }
          : {
              host: process.env.SMTP_HOST || '127.0.0.1',
              port: Number(process.env.SMTP_PORT || 1025),
              secure: false,
            },
      }),
  editor: lexicalEditor(),
  graphQL: {
    disablePlaygroundInProduction: true,
  },
  secret: process.env.PAYLOAD_SECRET || '',
  onInit: async (payload) => {
    if (!isDemoMode()) return
    try {
      await ensureDemoSeeded(payload)
    } catch (error) {
      payload.logger.error({ err: error }, '[DEMO_MODE] Automatic startup seed failed')
    }
  },
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    prodMigrations: migrations,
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
      disabled: !mcpEnabled,
      overrideApiKeyCollection: (collection) =>
        mcpEnabled
          ? collection
          : {
              ...collection,
              admin: {
                ...collection.admin,
                hidden: true,
              },
              access: {
                ...collection.access,
                create: () => false,
                read: () => false,
                update: () => false,
                delete: () => false,
                unlock: () => false,
              },
            },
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
        'business-info': { enabled: true },
      },
    }),
  ],
})
