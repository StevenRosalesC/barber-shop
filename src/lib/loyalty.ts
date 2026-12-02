import type { BusinessInfo } from '@/types/landing'

export const DEFAULT_LOYALTY_STAMPS_GOAL = 5
export const DEFAULT_LOYALTY_REWARD_TITLE = 'Corte de cortesía gratis'
export const DEFAULT_LOYALTY_REWARD_DESCRIPTION =
  'Al completar tus visitas en el sillón, disfruta tu próximo servicio principal sin costo.'

export interface LoyaltyConfig {
  enabled: boolean
  stampsGoal: number
  rewardTitle: string
  rewardDescription: string
}

export interface LoyaltyProgress {
  currentStamps: number
  stampsGoal: number
  remainingStamps: number
  progressPercent: number
  isRewardReady: boolean
  availableRewards: number
}

/**
 * Generate a URL-safe cryptographic token for a client's private loyalty card.
 * Uses Web Crypto so this module stays isomorphic and safe to import in client components.
 */
export function generateLoyaltyToken(): string {
  const bytes = new Uint8Array(16)
  globalThis.crypto.getRandomValues(bytes)
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

/**
 * Extract normalized loyalty configuration from BusinessInfo with safe fallbacks.
 */
export function getLoyaltyConfig(businessInfo?: Partial<BusinessInfo> | null): LoyaltyConfig {
  const enabled = businessInfo?.loyaltyEnabled !== false
  const rawGoal = Number(businessInfo?.loyaltyStampsGoal)
  const stampsGoal =
    Number.isFinite(rawGoal) && rawGoal >= 2 && rawGoal <= 20
      ? Math.floor(rawGoal)
      : DEFAULT_LOYALTY_STAMPS_GOAL

  const rewardTitle = businessInfo?.loyaltyRewardTitle?.trim() || DEFAULT_LOYALTY_REWARD_TITLE
  const rewardDescription =
    businessInfo?.loyaltyRewardDescription?.trim() || DEFAULT_LOYALTY_REWARD_DESCRIPTION

  return {
    enabled,
    stampsGoal,
    rewardTitle,
    rewardDescription,
  }
}

/**
 * Compute stamp progress and reward eligibility from current stamps and goal.
 */
export function computeLoyaltyProgress(stamps: number, stampsGoal: number): LoyaltyProgress {
  const safeGoal = Math.max(2, Math.floor(stampsGoal || DEFAULT_LOYALTY_STAMPS_GOAL))
  const safeStamps = Math.max(0, Math.floor(stamps || 0))
  const availableRewards = Math.floor(safeStamps / safeGoal)
  const isRewardReady = safeStamps >= safeGoal
  const displayedStamps = isRewardReady ? safeGoal : safeStamps
  const remainingStamps = isRewardReady ? 0 : safeGoal - safeStamps
  const progressPercent = Math.min(100, Math.round((displayedStamps / safeGoal) * 100))

  return {
    currentStamps: safeStamps,
    stampsGoal: safeGoal,
    remainingStamps,
    progressPercent,
    isRewardReady,
    availableRewards,
  }
}

/**
 * Build the absolute URL for a client's loyalty card page.
 */
export function getLoyaltyCardUrl(token: string, baseUrl?: string): string {
  const rawBase =
    baseUrl ||
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.DOMAIN ? `https://${process.env.DOMAIN}` : '') ||
    'http://localhost:3000'

  const withProtocol =
    rawBase.startsWith('http://') || rawBase.startsWith('https://')
      ? rawBase
      : `https://${rawBase}`
  const normalizedBase = withProtocol.replace(/\/+$/, '')

  return `${normalizedBase}/fidelidad/${encodeURIComponent(token)}`
}
