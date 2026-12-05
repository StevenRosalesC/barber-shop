import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { getLoyaltyConfig } from '@/lib/loyalty'
import { hasAdminRole } from '@/access'
import type { BusinessInfo } from '@/types/landing'

export async function POST(req: NextRequest) {
  try {
    const payloadConfig = await config
    const payload = await getPayload({ config: payloadConfig })

    // Verify authenticated admin/staff session
    const { user } = await payload.auth({ headers: req.headers })
    if (!hasAdminRole(user as { role?: string | null } | null)) {
      return NextResponse.json(
        { error: 'Debes iniciar sesión en BarberOS para canjear recompensas.' },
        { status: 401 },
      )
    }

    const body = await req.json()
    const token = typeof body?.token === 'string' ? body.token.trim() : ''

    if (!token) {
      return NextResponse.json({ error: 'Token de tarjeta requerido.' }, { status: 400 })
    }

    const [clientsRes, businessData] = await Promise.all([
      payload.find({
        collection: 'clients',
        where: { loyaltyToken: { equals: token } },
        limit: 1,
        overrideAccess: true,
      }),
      payload.findGlobal({
        slug: 'business-info',
        depth: 0,
      }),
    ])

    const clientDoc = clientsRes.docs[0]
    if (!clientDoc) {
      return NextResponse.json({ error: 'Tarjeta de fidelidad no encontrada.' }, { status: 404 })
    }

    const loyaltyConfig = getLoyaltyConfig(businessData as unknown as BusinessInfo)
    const currentStamps = clientDoc.loyaltyStamps || 0

    if (currentStamps < loyaltyConfig.stampsGoal) {
      return NextResponse.json(
        {
          error: `El cliente tiene ${currentStamps} de ${loyaltyConfig.stampsGoal} sellos necesarios para canjear.`,
        },
        { status: 400 },
      )
    }

    const updatedClient = await payload.update({
      collection: 'clients',
      id: clientDoc.id,
      overrideAccess: true,
      data: {
        loyaltyStamps: currentStamps - loyaltyConfig.stampsGoal,
        loyaltyRewardsRedeemed: (clientDoc.loyaltyRewardsRedeemed || 0) + 1,
      },
    })

    return NextResponse.json(
      {
        success: true,
        client: {
          id: updatedClient.id,
          name: updatedClient.name,
          loyaltyStamps: updatedClient.loyaltyStamps,
          loyaltyTotalVisits: updatedClient.loyaltyTotalVisits,
          loyaltyRewardsRedeemed: updatedClient.loyaltyRewardsRedeemed,
        },
      },
      {
        headers: {
          'Cache-Control': 'no-store',
        },
      },
    )
  } catch (err) {
    console.error('Error redeeming loyalty reward:', err)
    return NextResponse.json(
      { error: 'Error interno al procesar el canje de recompensa.' },
      { status: 500 },
    )
  }
}
