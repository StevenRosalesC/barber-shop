import type { MetadataRoute } from 'next'
import { getSiteUrl, isIndexingAllowed } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export default function robots(): MetadataRoute.Robots {
  if (!isIndexingAllowed()) {
    return {
      rules: [
        {
          userAgent: '*',
          disallow: '/',
        },
      ],
    }
  }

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
