import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import {
  buildBarberShopJsonLd,
  buildBaseMetadata,
  buildBookingMetadata,
  buildFaqJsonLd,
  buildHomeMetadata,
  getSiteUrl,
  resolveMediaUrl,
} from './seo'

describe('SEO helpers', () => {
  const originalAppUrl = process.env.NEXT_PUBLIC_APP_URL
  const originalDomain = process.env.DOMAIN
  const originalAllowIndexing = process.env.ALLOW_INDEXING

  beforeEach(() => {
    process.env.NEXT_PUBLIC_APP_URL = 'https://barberia.example.com/'
    delete process.env.DOMAIN
    delete process.env.ALLOW_INDEXING
  })

  afterEach(() => {
    process.env.NEXT_PUBLIC_APP_URL = originalAppUrl
    process.env.DOMAIN = originalDomain
    if (originalAllowIndexing === undefined) {
      delete process.env.ALLOW_INDEXING
    } else {
      process.env.ALLOW_INDEXING = originalAllowIndexing
    }
  })

  it('normalizes site URL without trailing slash', () => {
    expect(getSiteUrl()).toBe('https://barberia.example.com')
  })

  it('resolves relative Payload media URLs to absolute URLs', () => {
    expect(resolveMediaUrl({ url: '/api/media/file/logo.png' })).toBe(
      'https://barberia.example.com/api/media/file/logo.png',
    )
    expect(resolveMediaUrl('https://cdn.example.com/hero.jpg')).toBe(
      'https://cdn.example.com/hero.jpg',
    )
  })

  it('builds base metadata using BusinessInfo fields and fallbacks', () => {
    const meta = buildBaseMetadata({
      brandName: 'Limber Barbershop',
      tagline: 'Cortes de precisión',
      seoKeywords: 'barbería, fades, barba',
      logo: { url: '/api/media/file/logo.png' } as any,
    })

    expect(meta.title).toEqual({
      default: 'Limber Barbershop | Barbería & Reservas Online',
      template: '%s | Limber Barbershop',
    })
    expect(meta.description).toBe('Cortes de precisión')
    expect(meta.keywords).toEqual(['barbería', 'fades', 'barba'])
    expect(meta.openGraph?.siteName).toBe('Limber Barbershop')
    expect(meta.robots).toMatchObject({ index: false, follow: false })
  })

  it('enables search engine indexing when ALLOW_INDEXING is true', () => {
    process.env.ALLOW_INDEXING = 'true'
    const meta = buildBaseMetadata({ brandName: 'Limber Barbershop' })
    expect(meta.robots).toMatchObject({ index: true, follow: true })
  })

  it('builds home metadata preferring explicit SEO fields and falling back to hero', () => {
    const meta = buildHomeMetadata(
      {
        brandName: 'Limber Barbershop',
        tagline: 'Tagline base',
      },
      {
        id: 1,
        hero: {
          title: 'Estilo y Precisión',
          subtitle: 'Reserva tu turno en segundos',
          primaryCtaLabel: 'Reservar',
          primaryCtaUrl: '/booking',
          backgroundImage: { url: '/api/media/file/hero.jpg' } as any,
        },
      } as any,
    )

    expect(meta.title).toEqual({ absolute: 'Limber Barbershop | Estilo y Precisión' })
    expect(meta.description).toBe('Reserva tu turno en segundos')
    expect(meta.alternates?.canonical).toBe('/')
  })

  it('builds booking metadata dynamically with brand name', () => {
    const meta = buildBookingMetadata({
      brandName: 'Limber Barbershop',
    })

    expect(meta.title).toBe('Reservar Turno')
    expect(meta.description).toContain('Limber Barbershop')
    expect(meta.alternates?.canonical).toBe('/booking')
  })

  it('builds BarberShop and FAQPage JSON-LD schemas', () => {
    const shopSchema = buildBarberShopJsonLd({
      businessInfo: {
        brandName: 'Limber Barbershop',
        address: 'Av. Principal 123',
        phone: '+593 99 123 4567',
        email: 'hola@limber.com',
        schedules: [{ days: 'Lunes a Sábado', hours: '09:00 - 20:00' }],
      },
      services: [
        { id: 1, name: 'Corte Clásico', duration: 30, price: 15, description: 'Tijera y máquina' },
      ],
    })

    expect(shopSchema['@type']).toBe('BarberShop')
    expect(shopSchema.name).toBe('Limber Barbershop')
    expect(shopSchema.telephone).toBe('+593 99 123 4567')
    expect(shopSchema.hasOfferCatalog).toBeDefined()

    const faqSchema = buildFaqJsonLd([
      { question: '¿Aceptan tarjeta?', answer: 'Sí, todas las tarjetas.' },
    ])
    expect(faqSchema?.['@type']).toBe('FAQPage')
  })
})
