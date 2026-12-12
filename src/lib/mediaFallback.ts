export const FALLBACK_MEDIA = {
  heroBg: '/fallbacks/hero-bg.webp',
  bentoRitual: '/fallbacks/bento-ritual.webp',
  bentoHospitality: '/fallbacks/bento-hospitality.webp',
  lookbook: [
    '/fallbacks/lookbook-1.webp',
    '/fallbacks/lookbook-2.webp',
    '/fallbacks/lookbook-3.webp',
    '/fallbacks/lookbook-4.webp',
  ],
  favicon: '/barberos-icon.svg',
} as const

/**
 * Safely extract a non-empty media URL from a Payload relation (Media object, string URL, or ID).
 */
export function extractMediaUrl(media: unknown): string | null {
  if (typeof media === 'string') {
    const trimmed = media.trim()
    return trimmed.length > 0 ? trimmed : null
  }

  if (typeof media === 'object' && media !== null && 'url' in media) {
    const url = (media as { url?: unknown }).url
    if (typeof url === 'string') {
      const trimmed = url.trim()
      return trimmed.length > 0 ? trimmed : null
    }
  }

  return null
}

/**
 * Safely extract alt text from a Payload Media relation with a fallback label.
 */
export function extractMediaAlt(media: unknown, fallbackAlt: string): string {
  if (typeof media === 'object' && media !== null && 'alt' in media) {
    const alt = (media as { alt?: unknown }).alt
    if (typeof alt === 'string' && alt.trim().length > 0) {
      return alt.trim()
    }
  }
  return fallbackAlt
}

/**
 * Compute up to 2 uppercase initials for avatar fallbacks (e.g. "Carlos Méndez" -> "CM").
 */
export function getInitials(name?: string | null): string {
  if (!name) return ''
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (parts.length === 0) return ''
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}
