import { cache } from 'react'
import type { Metadata } from 'next'
import { getPayload } from 'payload'
import config from '@/payload.config'
import type { LandingPage as LandingPageType } from '@/payload-types'
import type { BusinessInfo, FaqItem, ServiceItem } from '@/types/landing'
import { getRuntimeEnv, resolveSiteUrl } from '@/lib/payloadOrigins'
import { FALLBACK_MEDIA } from '@/lib/mediaFallback'

const DEFAULT_BRAND = 'Barbershop'
const DEFAULT_DESCRIPTION =
  'Santuario de corte y afeitado tradicional. Reserva tu turno en línea con maestros barberos.'

/**
 * Provisional kill-switch for search engine indexing while testing in production.
 * Set `ALLOW_INDEXING=true` when ready to open the site to search engines.
 */
export function isIndexingAllowed(): boolean {
  return getRuntimeEnv('ALLOW_INDEXING') === 'true'
}

/**
 * Resolve the canonical site URL from environment variables without a trailing slash.
 */
export function getSiteUrl(): string {
  return resolveSiteUrl()
}

/**
 * Extract a media URL from a Payload Media object or string and make it absolute when needed.
 */
export function resolveMediaUrl(
  media: unknown,
  baseUrl: string = getSiteUrl(),
): string | undefined {
  let url: string | undefined

  if (typeof media === 'string' && media.trim()) {
    url = media.trim()
  } else if (typeof media === 'object' && media !== null && 'url' in media) {
    const candidate = (media as { url?: unknown }).url
    if (typeof candidate === 'string' && candidate.trim()) {
      url = candidate.trim()
    }
  }

  if (!url) return undefined
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  return `${baseUrl}${url.startsWith('/') ? '' : '/'}${url}`
}

/**
 * Request-memoized fetch of the BusinessInfo global.
 */
export const getBusinessInfo = cache(async (): Promise<BusinessInfo | null> => {
  try {
    const payloadConfig = await config
    const payload = await getPayload({ config: payloadConfig })
    const data = await payload.findGlobal({
      slug: 'business-info',
      depth: 2,
    })
    return (data as unknown as BusinessInfo) || null
  } catch (err) {
    console.error('Error fetching business-info global for SEO:', err)
    return null
  }
})

/**
 * Request-memoized fetch of the LandingPage global.
 */
export const getLandingPage = cache(async (): Promise<LandingPageType | null> => {
  try {
    const payloadConfig = await config
    const payload = await getPayload({ config: payloadConfig })
    const data = await payload.findGlobal({
      slug: 'landing-page',
      depth: 2,
    })
    return data || null
  } catch (err) {
    console.error('Error fetching landing-page global for SEO:', err)
    return null
  }
})

/**
 * Parse a comma-separated keywords string into an array.
 */
function parseKeywords(raw?: string | null): string[] | undefined {
  if (!raw) return undefined
  const items = raw
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean)
  return items.length > 0 ? items : undefined
}

/**
 * Build root layout metadata from BusinessInfo global.
 */
export function buildBaseMetadata(businessInfo: BusinessInfo | null): Metadata {
  const siteUrl = getSiteUrl()
  const brandName = businessInfo?.brandName?.trim() || DEFAULT_BRAND
  const defaultTitle =
    businessInfo?.seoTitle?.trim() || `${brandName} | Barbería & Reservas Online`
  const description =
    businessInfo?.seoDescription?.trim() ||
    businessInfo?.tagline?.trim() ||
    DEFAULT_DESCRIPTION
  const keywords = parseKeywords(businessInfo?.seoKeywords)

  const ogImageUrl =
    resolveMediaUrl(businessInfo?.ogImage, siteUrl) ||
    resolveMediaUrl(businessInfo?.logo, siteUrl)
  const faviconUrl =
    resolveMediaUrl(businessInfo?.favicon, siteUrl) ||
    resolveMediaUrl(businessInfo?.logo, siteUrl) ||
    resolveMediaUrl(FALLBACK_MEDIA.favicon, siteUrl)

  let metadataBase: URL | undefined
  try {
    metadataBase = new URL(siteUrl)
  } catch {
    metadataBase = undefined
  }

  return {
    metadataBase,
    title: {
      default: defaultTitle,
      template: `%s | ${brandName}`,
    },
    description,
    keywords,
    applicationName: brandName,
    icons: faviconUrl
      ? {
          icon: [{ url: faviconUrl }],
          shortcut: [{ url: faviconUrl }],
          apple: [{ url: faviconUrl }],
        }
      : undefined,
    openGraph: {
      type: 'website',
      locale: 'es_ES',
      siteName: brandName,
      title: defaultTitle,
      description,
      url: siteUrl,
      images: ogImageUrl
        ? [
            {
              url: ogImageUrl,
              alt: brandName,
            },
          ]
        : undefined,
    },
    twitter: {
      card: ogImageUrl ? 'summary_large_image' : 'summary',
      title: defaultTitle,
      description,
      images: ogImageUrl ? [ogImageUrl] : undefined,
    },
    robots: isIndexingAllowed()
      ? {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-image-preview': 'large',
            'max-snippet': -1,
          },
        }
      : {
          index: false,
          follow: false,
          nocache: true,
          googleBot: {
            index: false,
            follow: false,
            noimageindex: true,
          },
        },
  }
}

/**
 * Build Home Page metadata combining BusinessInfo and LandingPage hero data.
 */
export function buildHomeMetadata(
  businessInfo: BusinessInfo | null,
  landingPage: LandingPageType | null,
): Metadata {
  const siteUrl = getSiteUrl()
  const brandName = businessInfo?.brandName?.trim() || DEFAULT_BRAND
  const heroTitle = landingPage?.hero?.title?.trim()
  const heroSubtitle = landingPage?.hero?.subtitle?.trim()

  const title =
    businessInfo?.seoTitle?.trim() ||
    (heroTitle ? `${brandName} | ${heroTitle}` : `${brandName} | Barbería & Reservas Online`)

  const description =
    businessInfo?.seoDescription?.trim() ||
    heroSubtitle ||
    businessInfo?.tagline?.trim() ||
    DEFAULT_DESCRIPTION

  const ogImageUrl =
    resolveMediaUrl(businessInfo?.ogImage, siteUrl) ||
    resolveMediaUrl(landingPage?.hero?.backgroundImage, siteUrl) ||
    resolveMediaUrl(businessInfo?.logo, siteUrl)

  return {
    title: {
      absolute: title,
    },
    description,
    alternates: {
      canonical: '/',
    },
    openGraph: {
      type: 'website',
      locale: 'es_ES',
      siteName: brandName,
      title,
      description,
      url: `${siteUrl}/`,
      images: ogImageUrl
        ? [
            {
              url: ogImageUrl,
              alt: brandName,
            },
          ]
        : undefined,
    },
    twitter: {
      card: ogImageUrl ? 'summary_large_image' : 'summary',
      title,
      description,
      images: ogImageUrl ? [ogImageUrl] : undefined,
    },
  }
}

/**
 * Build Booking Page metadata from BusinessInfo global.
 */
export function buildBookingMetadata(businessInfo: BusinessInfo | null): Metadata {
  const siteUrl = getSiteUrl()
  const brandName = businessInfo?.brandName?.trim() || DEFAULT_BRAND
  const title = 'Reservar Turno'
  const fullTitle = `${title} | ${brandName}`
  const description = `Reserva tu turno en línea en ${brandName}. Selecciona servicio, barbero y horario disponible en tiempo real.`
  const ogImageUrl =
    resolveMediaUrl(businessInfo?.ogImage, siteUrl) ||
    resolveMediaUrl(businessInfo?.logo, siteUrl)

  return {
    title,
    description,
    alternates: {
      canonical: '/booking',
    },
    openGraph: {
      type: 'website',
      locale: 'es_ES',
      siteName: brandName,
      title: fullTitle,
      description,
      url: `${siteUrl}/booking`,
      images: ogImageUrl
        ? [
            {
              url: ogImageUrl,
              alt: fullTitle,
            },
          ]
        : undefined,
    },
    twitter: {
      card: ogImageUrl ? 'summary_large_image' : 'summary',
      title: fullTitle,
      description,
      images: ogImageUrl ? [ogImageUrl] : undefined,
    },
  }
}

/**
 * Build Schema.org BarberShop JSON-LD structured data for local SEO.
 */
export function buildBarberShopJsonLd(params: {
  businessInfo: BusinessInfo | null
  landingPage?: LandingPageType | null
  services?: ServiceItem[]
}): Record<string, unknown> {
  const { businessInfo, landingPage, services = [] } = params
  const siteUrl = getSiteUrl()
  const brandName = businessInfo?.brandName?.trim() || DEFAULT_BRAND
  const description =
    businessInfo?.seoDescription?.trim() ||
    businessInfo?.tagline?.trim() ||
    landingPage?.hero?.subtitle?.trim() ||
    DEFAULT_DESCRIPTION

  const logoUrl = resolveMediaUrl(businessInfo?.logo, siteUrl)
  const imageUrl =
    resolveMediaUrl(businessInfo?.ogImage, siteUrl) ||
    resolveMediaUrl(landingPage?.hero?.backgroundImage, siteUrl) ||
    logoUrl

  const sameAs = [businessInfo?.instagramUrl, businessInfo?.googleMapsUrl].filter(
    (u): u is string => Boolean(u && u.trim() && u !== 'https://instagram.com' && u !== 'https://maps.google.com'),
  )

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'BarberShop',
    '@id': `${siteUrl}/#barbershop`,
    name: brandName,
    description,
    url: siteUrl,
  }

  if (logoUrl) jsonLd.logo = logoUrl
  if (imageUrl) jsonLd.image = imageUrl
  if (businessInfo?.phone) jsonLd.telephone = businessInfo.phone
  if (businessInfo?.email) jsonLd.email = businessInfo.email
  if (businessInfo?.address) {
    jsonLd.address = {
      '@type': 'PostalAddress',
      streetAddress: businessInfo.address,
    }
  }
  if (businessInfo?.googleMapsUrl) {
    jsonLd.hasMap = businessInfo.googleMapsUrl
  }
  if (sameAs.length > 0) {
    jsonLd.sameAs = sameAs
  }
  if (businessInfo?.schedules && businessInfo.schedules.length > 0) {
    jsonLd.openingHours = businessInfo.schedules.map((s) => `${s.days}: ${s.hours}`)
  }

  if (services.length > 0) {
    jsonLd.hasOfferCatalog = {
      '@type': 'OfferCatalog',
      name: `Servicios de ${brandName}`,
      itemListElement: services.map((service) => ({
        '@type': 'Offer',
        priceCurrency: 'USD',
        price: service.price,
        itemOffered: {
          '@type': 'Service',
          name: service.name,
          description: service.description || undefined,
        },
      })),
    }
  }

  return jsonLd
}

/**
 * Build Schema.org FAQPage JSON-LD structured data when FAQ items exist.
 */
export function buildFaqJsonLd(items?: FaqItem[] | null): Record<string, unknown> | null {
  if (!items || items.length === 0) return null

  const validItems = items.filter((item) => item.question?.trim() && item.answer?.trim())
  if (validItems.length === 0) return null

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: validItems.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  }
}
