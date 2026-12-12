import type { Payload } from 'payload'
import { DEFAULT_BUSINESS_TIMEZONE, zonedTimeToUtc } from './availability'
import { defaultLandingData } from './defaultSeedData'
import { getDemoConfig, isDemoMode } from './demo'
import { getRuntimeEnv } from './payloadOrigins'

const WHITE_LABEL_BUSINESS_INFO = {
  brandName: 'BarberShop DEMO',
  showBrandNameInNav: true,
  tagline:
    'Plataforma demostrativa de reservas online, gestión de barberos y programa de fidelidad digital.',
  address: 'Av. Principal 123, Ciudad',
  googleMapsUrl: 'https://maps.google.com',
  googleReviewUrl: 'https://maps.google.com',
  phone: '+00 000 000 0000',
  whatsapp: '+00 000 000 0000',
  email: 'contacto@barbershop-demo.example',
  instagram: '@barbershop.demo',
  instagramUrl: 'https://instagram.com',
  seoTitle: 'BarberShop DEMO | Reservas Online & Agenda',
  seoDescription:
    'Entorno demostrativo marca blanca para barberías con reservas en tiempo real, panel administrativo y tarjeta de fidelidad digital.',
  seoKeywords: 'barbería, reservas online, agenda de citas, fidelidad digital, demo',
  schedules: [
    { days: 'Lunes a Sábado', hours: '09:00 - 19:00' },
    { days: 'Domingo', hours: 'Cerrado' },
  ],
  loyaltyEnabled: true,
  loyaltyStampsGoal: 5,
  loyaltyRewardTitle: 'Corte de cortesía gratis',
  loyaltyRewardDescription:
    'Al completar 5 visitas en el sillón, disfruta tu próximo servicio principal sin costo.',
}

const WHITE_LABEL_TESTIMONIALS = [
  {
    author: 'Cliente Demo 1',
    rating: 5,
    serviceDone: 'Experiencia Completa (Corte + Barba)',
    review:
      'Reserva rápida desde el celular, recordatorios puntuales y atención excelente sin tiempos de espera.',
  },
  {
    author: 'Cliente Demo 2',
    rating: 5,
    serviceDone: 'Degradado / Skin Fade',
    review:
      'Muy cómodo elegir barbero, fecha y hora en tiempo real. La tarjeta de fidelidad digital funciona genial.',
  },
  {
    author: 'Cliente Demo 3',
    rating: 5,
    serviceDone: 'Corte Clásico',
    review:
      'Excelente organización en la agenda y confirmación inmediata al instante de agendar.',
  },
]

export interface DemoResetSummary {
  resetAt: string
  demoUserEmail: string
  counts: {
    services: number
    barbers: number
    clients: number
    appointments: number
  }
}

const DEFAULT_WORKING_HOURS = [
  { day: 'monday' as const, enabled: true, start: '09:00', end: '19:00' },
  { day: 'tuesday' as const, enabled: true, start: '09:00', end: '19:00' },
  { day: 'wednesday' as const, enabled: true, start: '09:00', end: '19:00' },
  { day: 'thursday' as const, enabled: true, start: '09:00', end: '19:00' },
  { day: 'friday' as const, enabled: true, start: '09:00', end: '19:00' },
  { day: 'saturday' as const, enabled: true, start: '09:00', end: '18:00' },
  { day: 'sunday' as const, enabled: false, start: '10:00', end: '14:00' },
]

function formatZonedDate(date: Date, timeZone: string): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
  return formatter.format(date)
}

function getNextBusinessDayString(offsetDays: number, timeZone: string): string {
  const candidate = new Date()
  candidate.setUTCDate(candidate.getUTCDate() + offsetDays)

  // Skip Sunday (barbers are closed on Sundays in default demo schedules)
  const weekday = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
  }).format(candidate)

  if (weekday === 'Sun') {
    candidate.setUTCDate(candidate.getUTCDate() + (offsetDays >= 0 ? 1 : -1))
  }

  return formatZonedDate(candidate, timeZone)
}

/**
 * Wipes all demo collections and re-seeds realistic data plus the protected demo admin user.
 * Hard-fails if DEMO_MODE is not enabled so production data can never be touched.
 */
export async function resetAndSeedDemo(payload: Payload): Promise<DemoResetSummary> {
  if (!isDemoMode()) {
    throw new Error('Refusing to run demo reset while DEMO_MODE is disabled.')
  }

  const demoConfig = getDemoConfig()
  const timeZone =
    getRuntimeEnv('NEXT_PUBLIC_BUSINESS_TIMEZONE') || DEFAULT_BUSINESS_TIMEZONE
  const resetContext = {
    allowDemoReset: true,
    skipLoyaltyHook: true,
  }

  // 1. Reset business-info global with white-label demo data so media foreign keys are released before wiping media
  await payload.updateGlobal({
    slug: 'business-info',
    overrideAccess: true,
    context: resetContext,
    data: {
      ...WHITE_LABEL_BUSINESS_INFO,
      logo: null,
      ogImage: null,
      favicon: null,
    } as any,
  })

  // 2. Delete all collection documents in dependency-safe order
  const collectionsToWipe = [
    'appointments',
    'days-off',
    'clients',
    'barbers',
    'services',
    'media',
    'payload-mcp-api-keys',
    'users',
  ] as const

  for (const collection of collectionsToWipe) {
    try {
      await payload.delete({
        collection,
        where: {
          id: { exists: true },
        },
        overrideAccess: true,
        context: resetContext,
      })
    } catch (error) {
      // Ignore if optional plugin collection is unavailable
      if (collection !== 'payload-mcp-api-keys') {
        throw error
      }
      payload.logger.warn({ err: error }, 'Skipping payload-mcp-api-keys wipe during demo reset')
    }
  }

  // 3. Create protected demo admin user
  const demoUser = await payload.create({
    collection: 'users',
    overrideAccess: true,
    context: resetContext,
    data: {
      email: demoConfig.email,
      password: demoConfig.password,
      role: 'admin',
    },
  })

  // 4. Seed White-Label Services
  const serviceSeed = [
    {
      name: 'Corte Clásico',
      duration: 45,
      price: 15,
      description:
        'Diagnóstico personalizado, corte a tijera y máquina, lavado y acabado profesional.',
      active: true,
      order: 1,
    },
    {
      name: 'Degradado / Skin Fade',
      duration: 45,
      price: 18,
      description:
        'Degradado de precisión con transición limpia a navaja, perfilado de contornos y acabado mate.',
      active: true,
      order: 2,
    },
    {
      name: 'Ritual de Barba',
      duration: 30,
      price: 12,
      description:
        'Diseño y perfilado de barba con toalla caliente, afeitado con navaja y bálsamo calmante.',
      active: true,
      order: 3,
    },
    {
      name: 'Experiencia Completa (Corte + Barba)',
      duration: 60,
      price: 25,
      description:
        'Servicio integral de corte completo, perfilado de barba con toalla caliente y lavado.',
      active: true,
      order: 4,
    },
  ]

  const services = []
  for (const item of serviceSeed) {
    services.push(
      await payload.create({
        collection: 'services',
        overrideAccess: true,
        context: resetContext,
        data: item,
      }),
    )
  }

  // Update Landing Page global once services exist so required featuredServices.services is valid
  await payload.updateGlobal({
    slug: 'landing-page',
    overrideAccess: true,
    context: resetContext,
    data: {
      ...defaultLandingData,
      hero: {
        ...defaultLandingData.hero,
        backgroundImage: null,
        mobileImage: null,
        emblemImage: null,
      },
      featuredServices: {
        ...defaultLandingData.featuredServices,
        services: services.map((service) => service.id),
      },
      lookbook: {
        ...defaultLandingData.lookbook,
        items: defaultLandingData.lookbook.items.map((item) => ({
          ...item,
          image: null,
          barber: null,
        })),
      },
      testimonials: {
        ...defaultLandingData.testimonials,
        items: WHITE_LABEL_TESTIMONIALS,
      },
    } as any,
  })

  // 5. Seed White-Label Barbers
  const barberSeed = [
    {
      name: 'Barbero 1',
      bio: 'Especialista en degradados de precisión, taper fade y asesoría de estilo.',
      active: true,
      workingHours: DEFAULT_WORKING_HOURS,
    },
    {
      name: 'Barbero 2',
      bio: 'Especialista en corte clásico a tijera y ritual de barba con toalla caliente.',
      active: true,
      workingHours: DEFAULT_WORKING_HOURS,
    },
    {
      name: 'Barbero 3',
      bio: 'Especialista en cortes modernos texturizados y acabados naturales.',
      active: true,
      workingHours: DEFAULT_WORKING_HOURS,
    },
  ]

  const barbers = []
  for (const item of barberSeed) {
    barbers.push(
      await payload.create({
        collection: 'barbers',
        overrideAccess: true,
        context: resetContext,
        data: item,
      }),
    )
  }

  // 6. Seed White-Label Clients (with loyalty balances ready to explore /fidelidad/[token])
  const nowIso = new Date().toISOString()
  const clientSeed = [
    {
      name: 'Cliente Demo 1',
      email: 'cliente1@demo.local',
      phone: '+00 000 000 0001',
      loyaltyStamps: 4,
      loyaltyTotalVisits: 4,
      loyaltyRewardsRedeemed: 0,
      privacyAcceptedAt: nowIso,
      internalNotes: 'Ejemplo de cliente con 4/5 sellos acumulados.',
    },
    {
      name: 'Cliente Demo 2',
      email: 'cliente2@demo.local',
      phone: '+00 000 000 0002',
      loyaltyStamps: 5,
      loyaltyTotalVisits: 5,
      loyaltyRewardsRedeemed: 0,
      privacyAcceptedAt: nowIso,
      internalNotes: 'Tarjeta completa (5/5) — listo para probar canje de recompensa.',
    },
    {
      name: 'Cliente Demo 3',
      email: 'cliente3@demo.local',
      phone: '+00 000 000 0003',
      loyaltyStamps: 1,
      loyaltyTotalVisits: 6,
      loyaltyRewardsRedeemed: 1,
      privacyAcceptedAt: nowIso,
      internalNotes: 'Cliente frecuente de ejemplo con 1 recompensa canjeada.',
    },
  ]

  const clients = []
  for (const item of clientSeed) {
    clients.push(
      await payload.create({
        collection: 'clients',
        user: demoUser,
        overrideAccess: true,
        context: resetContext,
        data: item,
      }),
    )
  }

  // 7. Seed Sample Appointments (1 past completed + 3 upcoming confirmed)
  const previousDay = getNextBusinessDayString(-2, timeZone)
  const tomorrow = getNextBusinessDayString(1, timeZone)
  const dayAfterTomorrow = getNextBusinessDayString(2, timeZone)

  const appointmentSeed = [
    {
      client: clients[0].id,
      barber: barbers[0].id,
      service: services[3].id,
      startTime: zonedTimeToUtc(previousDay, '11:00', timeZone).toISOString(),
      status: 'completed' as const,
      loyaltyCredited: true,
      reminderSent: true,
      notes: 'Corte + barba con toalla caliente.',
    },
    {
      client: clients[0].id,
      barber: barbers[0].id,
      service: services[1].id,
      startTime: zonedTimeToUtc(tomorrow, '10:00', timeZone).toISOString(),
      status: 'confirmed' as const,
      loyaltyCredited: false,
      reminderSent: false,
      notes: 'Llegaré 5 minutos antes.',
    },
    {
      client: clients[1].id,
      barber: barbers[1].id,
      service: services[0].id,
      startTime: zonedTimeToUtc(tomorrow, '15:00', timeZone).toISOString(),
      status: 'confirmed' as const,
      loyaltyCredited: false,
      reminderSent: false,
      notes: 'Canje de corte de cortesía por fidelidad.',
    },
    {
      client: clients[2].id,
      barber: barbers[2].id,
      service: services[2].id,
      startTime: zonedTimeToUtc(dayAfterTomorrow, '11:30', timeZone).toISOString(),
      status: 'confirmed' as const,
      loyaltyCredited: false,
      reminderSent: false,
    },
  ]

  for (const item of appointmentSeed) {
    await payload.create({
      collection: 'appointments',
      user: demoUser,
      overrideAccess: true,
      context: resetContext,
      data: item,
    })
  }

  return {
    resetAt: new Date().toISOString(),
    demoUserEmail: demoConfig.email,
    counts: {
      services: services.length,
      barbers: barbers.length,
      clients: clients.length,
      appointments: appointmentSeed.length,
    },
  }
}

let pendingInitialSeed: Promise<boolean> | null = null

/**
 * Ensures a fresh demo database is seeded automatically on startup when DEMO_MODE is active.
 * Only runs `resetAndSeedDemo` if the `users` collection is empty, so container restarts never
 * wipe active demo sessions between scheduled resets.
 */
export async function ensureDemoSeeded(payload: Payload): Promise<boolean> {
  if (!isDemoMode() || getRuntimeEnv('SKIP_DEMO_AUTO_SEED') === 'true') {
    return false
  }

  if (pendingInitialSeed) {
    return pendingInitialSeed
  }

  pendingInitialSeed = (async () => {
    const { totalDocs } = await payload.count({
      collection: 'users',
      overrideAccess: true,
    })

    if (totalDocs > 0) {
      return false
    }

    payload.logger.info('[DEMO_MODE] Empty database detected on startup — running initial demo seed...')
    const summary = await resetAndSeedDemo(payload)
    payload.logger.info(
      { demoUserEmail: summary.demoUserEmail, counts: summary.counts },
      '[DEMO_MODE] Initial demo seed completed',
    )
    return true
  })()

  try {
    return await pendingInitialSeed
  } finally {
    pendingInitialSeed = null
  }
}
