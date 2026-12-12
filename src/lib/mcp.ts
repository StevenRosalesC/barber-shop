import { getRuntimeEnv } from './payloadOrigins'

const TRUTHY_VALUES = new Set(['true', '1'])
const FALSY_VALUES = new Set(['false', '0'])

/**
 * Resolve whether the Payload MCP server is enabled from runtime environment variables.
 * - Production: disabled by default; set `MCP_ENABLED=true` (or `1`) to enable.
 * - Non-production: enabled by default; set `MCP_ENABLED=false` (or `0`) to disable.
 */
export function isMcpEnabled(env?: Record<string, string | undefined>): boolean {
  const raw = getRuntimeEnv('MCP_ENABLED', env)?.toLowerCase()
  if (raw !== undefined) {
    if (TRUTHY_VALUES.has(raw)) return true
    if (FALSY_VALUES.has(raw)) return false
  }

  return getRuntimeEnv('NODE_ENV', env) !== 'production'
}
