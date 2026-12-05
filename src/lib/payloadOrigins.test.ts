import { describe, it, expect } from 'vitest'
import { normalizeOrigin, resolvePayloadOrigins, resolveSiteUrl } from './payloadOrigins'

describe('payloadOrigins', () => {
  it('strips trailing slashes and paths from URLs', () => {
    expect(normalizeOrigin('https://limber.barbershop.stevenrocaiche.space/')).toBe(
      'https://limber.barbershop.stevenrocaiche.space',
    )
    expect(normalizeOrigin('https://limber.barbershop.stevenrocaiche.space/admin/globals')).toBe(
      'https://limber.barbershop.stevenrocaiche.space',
    )
  })

  it('adds https:// to bare public domains and http:// to local hosts', () => {
    expect(normalizeOrigin('limber.barbershop.stevenrocaiche.space')).toBe(
      'https://limber.barbershop.stevenrocaiche.space',
    )
    expect(normalizeOrigin('localhost:3000')).toBe('http://localhost:3000')
    expect(normalizeOrigin('barbershop.local:3000')).toBe('http://barbershop.local:3000')
  })

  it('upgrades non-local http:// URLs to https:// in production and includes both in csrf/cors', () => {
    const resolved = resolvePayloadOrigins({
      NODE_ENV: 'production',
      NEXT_PUBLIC_APP_URL: 'http://limber.barbershop.stevenrocaiche.space/',
    })

    expect(resolved.serverURL).toBe('https://limber.barbershop.stevenrocaiche.space')
    expect(resolved.csrf).toContain('https://limber.barbershop.stevenrocaiche.space')
    expect(resolved.csrf).toContain('http://limber.barbershop.stevenrocaiche.space')
    expect(resolved.cors).toEqual(resolved.csrf)
  })

  it('merges NEXT_PUBLIC_APP_URL, DOMAIN, and CSRF_ORIGINS without duplicates', () => {
    const resolved = resolvePayloadOrigins({
      NODE_ENV: 'production',
      NEXT_PUBLIC_APP_URL: 'https://limber.barbershop.stevenrocaiche.space/',
      DOMAIN: 'limber.barbershop.stevenrocaiche.space',
      CSRF_ORIGINS: 'https://www.barbershop.stevenrocaiche.space/, https://limber.barbershop.stevenrocaiche.space',
    })

    expect(resolved.serverURL).toBe('https://limber.barbershop.stevenrocaiche.space')
    expect(resolved.csrf).toEqual([
      'https://limber.barbershop.stevenrocaiche.space',
      'https://www.barbershop.stevenrocaiche.space',
    ])
  })

  it('omits Payload CSRF/serverURL enforcement in development so plain HTTP local domains work without Sec-Fetch-Site', () => {
    const devEnv = {
      NODE_ENV: 'development',
      NEXT_PUBLIC_APP_URL: 'http://barbershop.local:3000',
      DOMAIN: 'barbershop.local',
    }
    const resolved = resolvePayloadOrigins(devEnv)

    expect(resolved.serverURL).toBeUndefined()
    expect(resolved.csrf).toEqual([])
    expect(resolved.cors).toEqual([])
    expect(resolveSiteUrl(devEnv)).toBe('http://barbershop.local:3000')
  })

  it('returns empty allowlists and undefined serverURL when no env vars are set', () => {
    const resolved = resolvePayloadOrigins({ NODE_ENV: 'production' })
    expect(resolved.serverURL).toBeUndefined()
    expect(resolved.csrf).toEqual([])
    expect(resolved.cors).toEqual([])
    expect(resolveSiteUrl({})).toBe('http://localhost:3000')
  })
})
