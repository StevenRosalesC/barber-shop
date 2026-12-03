import type { MetadataRoute } from 'next'
import { getSiteUrl } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl()

  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/booking', '/privacidad'],
        disallow: ['/admin/', '/api/', '/fidelidad/'],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  }
}
