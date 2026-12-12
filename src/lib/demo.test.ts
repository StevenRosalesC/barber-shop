import { describe, expect, it } from 'vitest'
import {
  DEFAULT_DEMO_RESET_INTERVAL_LABEL,
  DEFAULT_DEMO_USER_EMAIL,
  DEFAULT_DEMO_USER_PASSWORD,
  getDemoConfig,
  isDemoMode,
  isProtectedDemoUserEmail,
} from './demo'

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
