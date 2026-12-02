import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../payload.config'

export const defaultLandingData = {
  hero: {
    eyebrow: 'CORTES & RITUAL DE BARBA',
    title: 'El estándar del buen estilo y la precisión',
    subtitle: 'Reserva tu turno en segundos. Barberos expertos, puntualidad garantizada y productos premium en cada servicio.',
    primaryCtaLabel: 'Reservar Cita',
    primaryCtaUrl: '/booking',
    secondaryCtaEnabled: true,
    secondaryCtaLabel: 'Ver Servicios',
    secondaryCtaUrl: '#servicios',
  },
  trustStrip: {
    enabled: true,
    items: [
      { value: '4.9★', label: 'Calificación promedio en Google' },
      { value: '+3,500', label: 'Cortes y perfiles realizados' },
      { value: '100%', label: 'Puntualidad en citas agendadas' },
      { value: '3', label: 'Maestros barberos certificados' },
    ],
  },
  bentoExperience: {
    badge: 'NUESTRA EXPERIENCIA',
    title: 'El arte de cuidar cada detalle',
    subtitle: 'Un espacio concebido para desconectar del ritmo diario y disfrutar de un servicio con técnica tradicional y actitud moderna.',
    items: [
      {
        title: 'Cero Tiempos de Espera',
        size: 'standard',
        description: 'Respetamos tu agenda. Tu barbero y sillón están listos en el minuto exacto de tu cita.',
        tag: 'Puntualidad',
        icon: 'ph:calendar-check',
      },
      {
        title: 'Productos de Grado Profesional',
        size: 'large',
        description: 'Pomadas de fijación natural, tónicos fortificantes y bálsamos botánicos sin sulfatos.',
        tag: 'Calidad Premium',
        icon: 'ph:crown',
      },
      {
        title: 'Toalla Caliente & Vapor',
        size: 'standard',
        description: 'Ritual tradicional de toalla caliente aromatizada para abrir los poros y relajar la piel.',
        tag: 'Rituales',
        icon: 'ph:sparkle',
      },
      {
        title: 'Café de Especialidad & Bebidas',
        size: 'standard',
        description: 'Degustación de café espresso recién tostado y selección de cortesía para cada cliente.',
        tag: 'Hospitalidad',
        icon: 'ph:coffee',
      },
    ],
  },
  featuredServices: {
    badge: 'LA CARTA',
    title: 'Nuestros Servicios Principales',
    subtitle: 'Cada servicio incluye diagnóstico capilar, lavado tonificante y acabado profesional.',
    viewAllCtaLabel: 'Ver todos los servicios',
  },
  lookbook: {
    badge: 'LOOKBOOK RECIENTE',
    title: 'Cortes que definen personalidad',
    items: [
      { styleTag: 'Mid Taper Fade' },
      { styleTag: 'Ritual de Barba Completa' },
      { styleTag: 'Crop Top Texturizado' },
      { styleTag: 'Clásico Ejecutivo a Tijera' },
    ],
  },
  testimonials: {
    badge: 'TESTIMONIOS',
    title: 'Lo que dicen quienes ya nos visitaron',
    items: [
      {
        author: 'Alejandro Ramos',
        rating: 5,
        serviceDone: 'Experiencia Completa (Corte + Barba)',
        review: 'La mejor experiencia de barbería que he tenido. La toalla caliente y el café de cortesía marcan la diferencia. Cero tiempo de espera.',
      },
      {
        author: 'David Castillo',
        rating: 5,
        serviceDone: 'Degradado / Skin Fade',
        review: 'Puntualidad británica y un degradado impecable. Es la tercera vez que vengo y no cambio de barbero por nada.',
      },
      {
        author: 'Esteban Morales',
        rating: 5,
        serviceDone: 'Corte Signature',
        review: 'Ambiente muy relajado y profesional. Me asesoraron sobre qué estilo me favorecía y el resultado fue perfecto.',
      },
    ],
  },
  faq: {
    badge: 'PREGUNTAS FRECUENTES',
    title: 'Resolvemos tus dudas antes de agendar',
    items: [
      {
        question: '¿Es obligatorio reservar con anticipación?',
        answer: 'Recomendamos reservar tu cita a través de la web para garantizar que tu barbero y sillón estén listos sin esperas. Atendemos sin cita según disponibilidad.',
      },
      {
        question: '¿Qué métodos de pago aceptan?',
        answer: 'Aceptamos transferencias bancarias, tarjetas de crédito/débito (Visa, Mastercard) y efectivo directamente en el local.',
      },
      {
        question: '¿Puedo cancelar o cambiar la hora de mi cita?',
        answer: 'Sí, puedes reagendar o cancelar tu cita con al menos 2 horas de anticipación desde el enlace enviado a tu confirmación.',
      },
      {
        question: '¿Tienen parqueo para clientes?',
        answer: 'Sí, contamos con estacionamiento exclusivo y seguro para nuestros clientes frente al local.',
      },
    ],
  },
}

export const defaultBusinessInfoData = {
  brandName: 'Limber Barbershop',
  showBrandNameInNav: false,
  tagline: 'Santuario de corte y afeitado tradicional. Precisión arquitectónica y cosmética artesanal para el caballero contemporáneo.',
  address: 'Rio Seco',
  googleMapsUrl: 'https://maps.google.com',
  googleReviewUrl: 'https://maps.google.com',
  phone: '+54 (11) 4892-9100',
  whatsapp: '+54 9 11 4892-9100',
  email: 'concierge@atelierbarbershop.com',
  instagram: '@atelier.barbershop',
  instagramUrl: 'https://instagram.com',
  seoKeywords: 'barbería, corte de cabello, perfilado de barba, toalla caliente, reservar cita online',
  schedules: [
    { days: 'Lunes a Sábado', hours: '09:00 - 20:00' },
    { days: 'Domingo', hours: 'Cerrado por mantenimiento' },
  ],
}

async function seedGlobals() {
  console.log('🌱 Starting Globals seed process...')
  const payload = await getPayload({ config })

  try {
    // 1. Seed or update Business Info Global
    const updatedBusiness = await payload.updateGlobal({
      slug: 'business-info',
      data: defaultBusinessInfoData as any,
    })
    console.log('✅ Business Info successfully seeded/updated!')
    console.log('✨ Brand name:', updatedBusiness?.brandName)

    // 2. Seed or update Landing Page Global
    const updatedLanding = await payload.updateGlobal({
      slug: 'landing-page',
      data: defaultLandingData as any,
    })
    console.log('✅ Landing Page data successfully seeded/updated!')
    console.log('✨ Hero title:', updatedLanding.hero?.title)

    process.exit(0)
  } catch (error) {
    console.error('❌ Error seeding globals:', error)
    process.exit(1)
  }
}

seedGlobals()
