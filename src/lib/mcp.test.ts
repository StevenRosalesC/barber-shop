import { describe, expect, it } from 'vitest'
import { isMcpEnabled } from './mcp'

describe('isMcpEnabled', () => {
  it('is disabled by default in production', () => {
    expect(isMcpEnabled({ NODE_ENV: 'production' })).toBe(false)
    expect(isMcpEnabled({ NODE_ENV: 'production', MCP_ENABLED: '' })).toBe(false)
    expect(isMcpEnabled({ NODE_ENV: 'production', MCP_ENABLED: '   ' })).toBe(false)
  })

  it('enables MCP in production when MCP_ENABLED is true or 1', () => {
    expect(isMcpEnabled({ NODE_ENV: 'production', MCP_ENABLED: 'true' })).toBe(true)
    expect(isMcpEnabled({ NODE_ENV: 'production', MCP_ENABLED: 'TRUE' })).toBe(true)
    expect(isMcpEnabled({ NODE_ENV: 'production', MCP_ENABLED: ' 1 ' })).toBe(true)
  })

  it('keeps MCP disabled in production for false, 0, or unrecognized values', () => {
    expect(isMcpEnabled({ NODE_ENV: 'production', MCP_ENABLED: 'false' })).toBe(false)
    expect(isMcpEnabled({ NODE_ENV: 'production', MCP_ENABLED: '0' })).toBe(false)
    expect(isMcpEnabled({ NODE_ENV: 'production', MCP_ENABLED: 'yes' })).toBe(false)
  })

  it('is enabled by default outside production and can be explicitly disabled', () => {
    expect(isMcpEnabled({ NODE_ENV: 'development' })).toBe(true)
    expect(isMcpEnabled({})).toBe(true)
    expect(isMcpEnabled({ NODE_ENV: 'development', MCP_ENABLED: 'false' })).toBe(false)
    expect(isMcpEnabled({ NODE_ENV: 'development', MCP_ENABLED: 'FALSE' })).toBe(false)
    expect(isMcpEnabled({ NODE_ENV: 'development', MCP_ENABLED: '0' })).toBe(false)
  })
})
