import { describe, it, expect, vi } from 'vitest'
import {
  computeLoyaltyProgress,
  DEFAULT_LOYALTY_REWARD_TITLE,
  DEFAULT_LOYALTY_STAMPS_GOAL,
  generateLoyaltyToken,
  getLoyaltyCardUrl,
  getLoyaltyConfig,
} from './loyalty'
import { buildVisitCompletedEmailHtml, sendVisitCompletedEmail } from './email'

describe('Loyalty helpers', () => {
  it('generates unique 32-char hex tokens', () => {
    const a = generateLoyaltyToken()
    const b = generateLoyaltyToken()
    expect(a).toMatch(/^[a-f0-9]{32}$/)
    expect(b).toMatch(/^[a-f0-9]{32}$/)
    expect(a).not.toBe(b)
  })

  it('normalizes loyalty config with defaults and bounds', () => {
    expect(getLoyaltyConfig(null)).toMatchObject({
      enabled: true,
      stampsGoal: DEFAULT_LOYALTY_STAMPS_GOAL,
      rewardTitle: DEFAULT_LOYALTY_REWARD_TITLE,
    })

    expect(
      getLoyaltyConfig({
        loyaltyEnabled: false,
        loyaltyStampsGoal: 6,
        loyaltyRewardTitle: '50% de descuento',
      }),
    ).toMatchObject({
      enabled: false,
      stampsGoal: 6,
      rewardTitle: '50% de descuento',
    })

    // Out-of-bounds goal falls back to default
    expect(getLoyaltyConfig({ loyaltyStampsGoal: 1 }).stampsGoal).toBe(DEFAULT_LOYALTY_STAMPS_GOAL)
  })

  it('computes progress and reward readiness accurately', () => {
    expect(computeLoyaltyProgress(0, 5)).toEqual({
      currentStamps: 0,
      stampsGoal: 5,
      remainingStamps: 5,
      progressPercent: 0,
      isRewardReady: false,
      availableRewards: 0,
    })

    expect(computeLoyaltyProgress(3, 5)).toEqual({
      currentStamps: 3,
      stampsGoal: 5,
      remainingStamps: 2,
      progressPercent: 60,
      isRewardReady: false,
      availableRewards: 0,
    })

    expect(computeLoyaltyProgress(5, 5)).toEqual({
      currentStamps: 5,
      stampsGoal: 5,
      remainingStamps: 0,
      progressPercent: 100,
      isRewardReady: true,
      availableRewards: 1,
    })

    expect(computeLoyaltyProgress(11, 5)).toEqual({
      currentStamps: 11,
      stampsGoal: 5,
      remainingStamps: 0,
      progressPercent: 100,
      isRewardReady: true,
      availableRewards: 2,
    })
  })

  it('builds canonical loyalty card URL', () => {
    expect(getLoyaltyCardUrl('abc123', 'https://barberia.example.com/')).toBe(
      'https://barberia.example.com/fidelidad/abc123',
    )
  })

  it('builds thank-you email HTML with embedded visual loyalty card and link', () => {
    const html = buildVisitCompletedEmailHtml({
      brandName: 'Limber Barbershop',
      clientName: 'Carlos Pérez',
      serviceName: 'Corte Signature',
      barberName: 'Juan',
      bookingUrl: 'https://barberia.example.com/booking',
      loyalty: {
        stamps: 3,
        stampsGoal: 5,
        rewardTitle: 'Corte de cortesía gratis',
        totalVisits: 3,
        rewardsRedeemed: 0,
        cardUrl: 'https://barberia.example.com/fidelidad/tok123',
      },
    })

    expect(html).toContain('Carlos Pérez')
    expect(html).toContain('Tarjeta de Fidelidad')
    expect(html).toContain('3<span')
    expect(html).toContain('https://barberia.example.com/fidelidad/tok123')
    expect(html).toContain('Ver mi tarjeta de fidelidad en la web')
    expect(html).toContain('Corte de cortesía gratis')
  })

  it('dispatches visit completed email with reward unlocked subject when goal reached', async () => {
    const sendEmail = vi.fn().mockResolvedValue(undefined)
    await sendVisitCompletedEmail({
      payload: { sendEmail },
      brandName: 'Limber Barbershop',
      clientName: 'Carlos',
      clientEmail: 'carlos@example.com',
      loyalty: {
        stamps: 5,
        stampsGoal: 5,
        rewardTitle: 'Corte gratis',
        totalVisits: 5,
        rewardsRedeemed: 0,
        cardUrl: 'https://barberia.example.com/fidelidad/tok555',
      },
    })

    expect(sendEmail).toHaveBeenCalledTimes(1)
    const arg = sendEmail.mock.calls[0][0]
    expect(arg.to).toBe('carlos@example.com')
    expect(arg.subject).toContain('Desbloqueaste tu recompensa')
    expect(arg.html).toContain('Recompensa Lista')
    expect(arg.html).toContain('https://barberia.example.com/fidelidad/tok555')
  })
})
