import { getRuntimeEnv } from './payloadOrigins'

const TRUTHY_VALUES = new Set(['true', '1'])

export const DEFAULT_DEMO_USER_EMAIL = 'demo@stevenrosales.tech'
export const DEFAULT_DEMO_USER_PASSWORD = 'demo123456'
export const DEFAULT_DEMO_RESET_INTERVAL_LABEL = 'cada 6 horas'

export interface DemoConfig {
  enabled: boolean
  email: string
  password: string
  resetIntervalLabel: string
}

/**
 * Resolve whether the application is running in Demo Mode from runtime env vars.
 * Always disabled unless `DEMO_MODE=true` (or `1`) is explicitly configured.
 */
export function isDemoMode(env?: Record<string, string | undefined>): boolean {
  const raw = getRuntimeEnv('DEMO_MODE', env)?.toLowerCase()
  return raw !== undefined && TRUTHY_VALUES.has(raw)
}

/**
 * Resolve demo credentials and display settings at runtime.
 */
export function getDemoConfig(env?: Record<string, string | undefined>): DemoConfig {
  const email = (getRuntimeEnv('DEMO_USER_EMAIL', env) || DEFAULT_DEMO_USER_EMAIL).toLowerCase()
  const password = getRuntimeEnv('DEMO_USER_PASSWORD', env) || DEFAULT_DEMO_USER_PASSWORD
  const resetIntervalLabel =
    getRuntimeEnv('DEMO_RESET_INTERVAL_LABEL', env) || DEFAULT_DEMO_RESET_INTERVAL_LABEL

  return {
    enabled: isDemoMode(env),
    email,
    password,
    resetIntervalLabel,
  }
}

/**
 * Returns true if `email` matches the protected demo account while DEMO_MODE is active.
 */
export function isProtectedDemoUserEmail(
  email?: string | null,
  env?: Record<string, string | undefined>,
): boolean {
  if (!email) return false
  const demo = getDemoConfig(env)
  if (!demo.enabled) return false
  return email.trim().toLowerCase() === demo.email
}
