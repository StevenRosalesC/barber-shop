import { describe, expect, it, vi, afterEach } from 'vitest'
import {
  DEFAULT_DEMO_RESET_INTERVAL_LABEL,
  DEFAULT_DEMO_USER_EMAIL,
  DEFAULT_DEMO_USER_PASSWORD,
  getDemoConfig,
  isDemoMode,
  isProtectedDemoUserEmail,
} from './demo'
import { ensureDemoSeeded } from './demoSeed'

describe('demo config', () => {
  it('is disabled by default unless DEMO_MODE is true or 1', () => {
    expect(isDemoMode({})).toBe(false)
    expect(isDemoMode({ NODE_ENV: 'production' })).toBe(false)
    expect(isDemoMode({ DEMO_MODE: 'false' })).toBe(false)
    expect(isDemoMode({ DEMO_MODE: '0' })).toBe(false)
    expect(isDemoMode({ DEMO_MODE: 'yes' })).toBe(false)

    expect(isDemoMode({ DEMO_MODE: 'true' })).toBe(true)
    expect(isDemoMode({ DEMO_MODE: 'TRUE' })).toBe(true)
    expect(isDemoMode({ DEMO_MODE: ' 1 ' })).toBe(true)
  })

  it('uses configured defaults and supports env overrides', () => {
    const defaults = getDemoConfig({ DEMO_MODE: 'true' })
    expect(defaults).toEqual({
      enabled: true,
      email: DEFAULT_DEMO_USER_EMAIL,
      password: DEFAULT_DEMO_USER_PASSWORD,
      resetIntervalLabel: DEFAULT_DEMO_RESET_INTERVAL_LABEL,
    })

    const custom = getDemoConfig({
      DEMO_MODE: 'true',
      DEMO_USER_EMAIL: '  CUSTOM@Example.COM ',
      DEMO_USER_PASSWORD: 'secret-demo-password',
      DEMO_RESET_INTERVAL_LABEL: 'cada hora',
    })
    expect(custom).toEqual({
      enabled: true,
      email: 'custom@example.com',
      password: 'secret-demo-password',
      resetIntervalLabel: 'cada hora',
    })
  })

  it('only protects the demo user email when DEMO_MODE is enabled', () => {
    expect(isProtectedDemoUserEmail('demo@stevenrosales.tech', { DEMO_MODE: 'false' })).toBe(false)
    expect(isProtectedDemoUserEmail('demo@stevenrosales.tech', {})).toBe(false)
    expect(isProtectedDemoUserEmail('DEMO@stevenrosales.tech', { DEMO_MODE: 'true' })).toBe(true)
    expect(isProtectedDemoUserEmail('other@stevenrosales.tech', { DEMO_MODE: 'true' })).toBe(false)
    expect(isProtectedDemoUserEmail(null, { DEMO_MODE: 'true' })).toBe(false)
  })
})

describe('ensureDemoSeeded', () => {
  const originalDemoMode = process.env.DEMO_MODE
  const originalSkip = process.env.SKIP_DEMO_AUTO_SEED

  afterEach(() => {
    if (originalDemoMode === undefined) delete process.env.DEMO_MODE
    else process.env.DEMO_MODE = originalDemoMode

    if (originalSkip === undefined) delete process.env.SKIP_DEMO_AUTO_SEED
    else process.env.SKIP_DEMO_AUTO_SEED = originalSkip
  })

  it('does nothing when DEMO_MODE is disabled', async () => {
    delete process.env.DEMO_MODE
    const count = vi.fn()
    const seeded = await ensureDemoSeeded({ count } as any)
    expect(seeded).toBe(false)
    expect(count).not.toHaveBeenCalled()
  })

  it('does nothing when users already exist in demo database', async () => {
    process.env.DEMO_MODE = 'true'
    const count = vi.fn().mockResolvedValue({ totalDocs: 1 })
    const seeded = await ensureDemoSeeded({ count } as any)
    expect(seeded).toBe(false)
    expect(count).toHaveBeenCalledWith({ collection: 'users', overrideAccess: true })
  })

  it('skips when SKIP_DEMO_AUTO_SEED is true', async () => {
    process.env.DEMO_MODE = 'true'
    process.env.SKIP_DEMO_AUTO_SEED = 'true'
    const count = vi.fn()
    const seeded = await ensureDemoSeeded({ count } as any)
    expect(seeded).toBe(false)
    expect(count).not.toHaveBeenCalled()
  })
})
