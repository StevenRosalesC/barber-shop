const LOCAL_HOST_PATTERN = /^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\]|.+\.local)(:\d+)?$/i

function getDefaultEnv(): Record<string, string | undefined> {
  return typeof process !== 'undefined' && process.env ? process.env : {}
}

/**
 * Read an environment variable dynamically at runtime so Next.js does not
 * statically inline NEXT_PUBLIC_* placeholders during `docker build` / `next build`.
 */
export function getRuntimeEnv(
  key: string,
  env: Record<string, string | undefined> = getDefaultEnv(),
): string | undefined {
  const value = env[key]
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : undefined
}

/**
 * Normalize a raw URL or hostname into a strict RFC origin (`protocol//host[:port]`)
 * without trailing slashes or paths.
 */
export function normalizeOrigin(raw?: string | null): string | null {
  if (!raw) return null
  const trimmed = raw.trim()
  if (!trimmed) return null

  const hasProtocol = /^https?:\/\//i.test(trimmed)
  const candidate = hasProtocol
    ? trimmed
    : LOCAL_HOST_PATTERN.test(trimmed.split('/')[0] || '')
      ? `http://${trimmed}`
      : `https://${trimmed}`

  try {
    const parsed = new URL(candidate)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null
    }
    return parsed.origin
  } catch {
    return null
  }
}

function isLocalOrigin(origin: string): boolean {
  try {
    const { host } = new URL(origin)
    return LOCAL_HOST_PATTERN.test(host)
  } catch {
    return false
  }
}

export interface PayloadOrigins {
  serverURL?: string
  csrf: string[]
  cors: string[]
}

/**
 * Resolve normalized `serverURL`, `csrf`, and `cors` origins for Payload CMS
 * from runtime environment variables so reverse-proxy HTTPS deployments never
 * fail cookie/CSRF checks due to trailing slashes, protocol mismatches, or
 * build-time NEXT_PUBLIC_* inlining.
 */
export function resolvePayloadOrigins(
  env: Record<string, string | undefined> = getDefaultEnv(),
): PayloadOrigins {
  const isProd = env.NODE_ENV === 'production'

  // In local development (plain HTTP on custom domains like http://barbershop.local:3000),
  // browsers omit Sec-Fetch-Site because non-localhost HTTP is not a trustworthy origin.
  // If Payload's csrf list is non-empty, extractJWT rejects cookie auth on GET navigations
  // when Sec-Fetch-Site is absent, trapping /admin in a login redirect loop.
  if (!isProd) {
    return {
      serverURL: undefined,
      csrf: [],
      cors: [],
    }
  }

  const rawCandidates = [
    getRuntimeEnv('SERVER_URL', env),
    getRuntimeEnv('APP_URL', env),
    getRuntimeEnv('NEXT_PUBLIC_APP_URL', env),
    getRuntimeEnv('DOMAIN', env),
  ]

  const extraOrigins = (getRuntimeEnv('CSRF_ORIGINS', env) || '')
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)

  const origins = new Set<string>()
  let primaryServerURL: string | undefined

  const addOrigin = (raw?: string | null, isPrimaryCandidate = false) => {
    const normalized = normalizeOrigin(raw)
    if (!normalized) return

    let preferred = normalized
    // Behind HTTPS reverse proxies (Easypanel/Traefik/Cloudflare), an http:// public URL
    // would fail Origin matching against the browser's https:// Origin header.
    if (normalized.startsWith('http://') && !isLocalOrigin(normalized)) {
      const httpsVariant = normalized.replace(/^http:\/\//i, 'https://')
      origins.add(httpsVariant)
      preferred = httpsVariant
    }

    origins.add(normalized)

    if (isPrimaryCandidate && !primaryServerURL) {
      primaryServerURL = preferred
    }
  }

  for (const candidate of rawCandidates) {
    addOrigin(candidate, true)
  }

  for (const extra of extraOrigins) {
    addOrigin(extra, false)
  }

  const allowlist = Array.from(origins)

  return {
    serverURL: primaryServerURL,
    csrf: allowlist,
    cors: allowlist,
  }
}

/**
 * Resolve the canonical site URL at runtime without a trailing slash.
 */
export function resolveSiteUrl(
  env: Record<string, string | undefined> = getDefaultEnv(),
): string {
  const isProd = env.NODE_ENV === 'production'
  const rawCandidates = [
    getRuntimeEnv('SERVER_URL', env),
    getRuntimeEnv('APP_URL', env),
    getRuntimeEnv('NEXT_PUBLIC_APP_URL', env),
    getRuntimeEnv('DOMAIN', env),
  ]

  for (const candidate of rawCandidates) {
    const normalized = normalizeOrigin(candidate)
    if (!normalized) continue
    if (isProd && normalized.startsWith('http://') && !isLocalOrigin(normalized)) {
      return normalized.replace(/^http:\/\//i, 'https://')
    }
    return normalized
  }

  return 'http://localhost:3000'
}
