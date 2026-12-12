import { describe, it, expect } from 'vitest'
import fs from 'fs'
import path from 'path'
import {
  FALLBACK_MEDIA,
  extractMediaAlt,
  extractMediaUrl,
  getInitials,
} from './mediaFallback'

describe('mediaFallback helpers', () => {
  it('extracts media URLs from strings and Payload Media objects', () => {
    expect(extractMediaUrl('/api/media/file/hero.jpg')).toBe('/api/media/file/hero.jpg')
    expect(extractMediaUrl('  https://cdn.example.com/a.webp  ')).toBe('https://cdn.example.com/a.webp')
    expect(extractMediaUrl({ url: '/api/media/file/logo.png' })).toBe('/api/media/file/logo.png')
    expect(extractMediaUrl({ url: '   ' })).toBeNull()
    expect(extractMediaUrl(123)).toBeNull()
    expect(extractMediaUrl(null)).toBeNull()
    expect(extractMediaUrl(undefined)).toBeNull()
  })

  it('extracts media alt text with fallback', () => {
    expect(extractMediaAlt({ alt: 'Corte clásico' }, 'Fallback')).toBe('Corte clásico')
    expect(extractMediaAlt({ alt: '   ' }, 'Fallback')).toBe('Fallback')
    expect(extractMediaAlt('/img.jpg', 'Fallback')).toBe('Fallback')
    expect(extractMediaAlt(null, 'Fallback')).toBe('Fallback')
  })

  it('computes clean initials for barber avatar fallbacks', () => {
    expect(getInitials('Carlos Méndez')).toBe('CM')
    expect(getInitials('Juan Pablo Soto')).toBe('JS')
    expect(getInitials('Limber')).toBe('LI')
    expect(getInitials('  ')).toBe('')
    expect(getInitials(null)).toBe('')
  })

  it('references existing local assets in public/', () => {
    const publicDir = path.resolve(process.cwd(), 'public')
    const allPaths = [
      FALLBACK_MEDIA.heroBg,
      FALLBACK_MEDIA.bentoRitual,
      FALLBACK_MEDIA.bentoHospitality,
      FALLBACK_MEDIA.favicon,
      ...FALLBACK_MEDIA.lookbook,
    ]

    for (const assetPath of allPaths) {
      const fullPath = path.join(publicDir, assetPath.replace(/^\//, ''))
      expect(fs.existsSync(fullPath), `Missing fallback asset: ${assetPath}`).toBe(true)
    }
  })
})
