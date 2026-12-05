import { describe, it, expect } from 'vitest'
import { hasAdminRole, isAdmin, isAdminPanelUser, isPublicRead } from './index'

describe('access helpers', () => {
  it('allows authenticated admin users and blocks unauthenticated or non-admin users', () => {
    expect(hasAdminRole({ role: 'admin' })).toBe(true)
    expect(hasAdminRole({ role: 'barber' })).toBe(false)
    expect(hasAdminRole({ role: null })).toBe(false)
    expect(hasAdminRole(null)).toBe(false)
    expect(hasAdminRole(undefined)).toBe(false)

    expect(isAdmin({ req: { user: { role: 'admin' } } } as any)).toBe(true)
    expect(isAdmin({ req: { user: null } } as any)).toBe(false)

    expect(isAdminPanelUser({ req: { user: { role: 'admin' } } } as any)).toBe(true)
    expect(isAdminPanelUser({ req: { user: null } } as any)).toBe(false)
    expect(isPublicRead({ req: { user: null } } as any)).toBe(true)
  })
})
