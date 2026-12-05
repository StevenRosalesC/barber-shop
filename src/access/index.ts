import type { Access, PayloadRequest } from 'payload'

type AuthenticatedUser = {
  role?: string | null
} | null | undefined

/**
 * Checks whether the authenticated Payload user holds the `admin` role.
 */
export function hasAdminRole(user: AuthenticatedUser): boolean {
  if (!user) return false
  return user.role === 'admin'
}

export const isAdmin: Access = ({ req }) => {
  return hasAdminRole(req.user as AuthenticatedUser)
}

export const isAdminPanelUser = ({ req }: { req: PayloadRequest }): boolean => {
  return hasAdminRole(req.user as AuthenticatedUser)
}

export const isPublicRead: Access = () => true
