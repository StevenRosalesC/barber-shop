import React from 'react'
import Link from 'next/link'
import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { getBusinessInfo } from '@/lib/seo'
import { computeLoyaltyProgress, getLoyaltyCardUrl, getLoyaltyConfig } from '@/lib/loyalty'
import { Navbar } from '@/components/landing/Navbar'
import { Footer } from '@/components/landing/Footer'
import { LoyaltyCard } from '@/components/loyalty/LoyaltyCard'
import { RedeemRewardButton } from '@/components/loyalty/RedeemRewardButton'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const businessInfo = await getBusinessInfo()
  const brandName = businessInfo?.brandName || 'Barbershop'

  return {
    title: 'Tarjeta de Fidelidad',
    description: `Consulta tus sellos y recompensas acumuladas en ${brandName}.`,
    robots: {
      index: false,
      follow: false,
    },
  }
}

interface LoyaltyPageProps {
  params: Promise<{
    token: string
  }>
}

export default async function LoyaltyCardPage({ params }: LoyaltyPageProps) {
  const { token } = await params
  const cleanToken = decodeURIComponent(token || '').trim()
  if (!cleanToken) {
    notFound()
  }

  const payloadConfig = await config
  const payload = await getPayload({ config: payloadConfig })

  const requestHeaders = await headers()
  const [businessInfo, clientsRes, authRes] = await Promise.all([
    getBusinessInfo(),
    payload.find({
      collection: 'clients',
      where: {
        loyaltyToken: { equals: cleanToken },
      },
      limit: 1,
      overrideAccess: true,
    }),
    payload.auth({ headers: requestHeaders }).catch(() => ({ user: null })),
  ])

  const clientDoc = clientsRes.docs[0]
  if (!clientDoc) {
    notFound()
  }

  const loyaltyConfig = getLoyaltyConfig(businessInfo)
  const currentStamps = clientDoc.loyaltyStamps || 0
  const progress = computeLoyaltyProgress(currentStamps, loyaltyConfig.stampsGoal)
  const isStaff = Boolean(authRes?.user)
  const cardUrl = getLoyaltyCardUrl(cleanToken)

  return (
    <div className="min-h-[100dvh] bg-atelier-bg text-atelier-text selection:bg-atelier-gold selection:text-stone-950 font-sans flex flex-col justify-between">
      <Navbar
        brandName={businessInfo?.brandName}
        logo={businessInfo?.logo}
        showBrandName={businessInfo?.showBrandNameInNav ?? true}
      />

      <main className="flex-1 pt-28 sm:pt-32 pb-16 sm:pb-24 px-4 sm:px-6 lg:px-10">
        <div className="max-w-xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-atelier-gold block">
              Club de Clientes
            </span>
            <h1 className="text-2xl sm:text-3xl font-light uppercase tracking-tight text-atelier-text">
              Tu Tarjeta de Fidelidad
            </h1>
            <p className="text-xs sm:text-sm text-atelier-secondary font-light">
              Cada visita completada suma automáticamente un sello hacia tu recompensa.
            </p>
          </div>

          <LoyaltyCard
            brandName={businessInfo?.brandName}
            clientName={clientDoc.name}
            stamps={currentStamps}
            stampsGoal={loyaltyConfig.stampsGoal}
            rewardTitle={loyaltyConfig.rewardTitle}
            rewardDescription={loyaltyConfig.rewardDescription}
            totalVisits={clientDoc.loyaltyTotalVisits || 0}
            rewardsRedeemed={clientDoc.loyaltyRewardsRedeemed || 0}
            cardUrl={cardUrl}
            cardPath={`/fidelidad/${cleanToken}`}
          />

          {isStaff && progress.isRewardReady && (
            <RedeemRewardButton
              token={cleanToken}
              stampsGoal={loyaltyConfig.stampsGoal}
              rewardTitle={loyaltyConfig.rewardTitle}
            />
          )}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href="/booking"
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 bg-atelier-gold hover:bg-atelier-gold-hover text-stone-950 font-semibold text-xs uppercase tracking-wider rounded-sm transition-colors cursor-pointer active:scale-[0.98]"
            >
              Reservar próxima cita
            </Link>
            <Link
              href="/"
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 bg-atelier-surface-high hover:bg-atelier-surface-highest text-atelier-text font-medium text-xs uppercase tracking-wider rounded-sm border border-atelier-border transition-colors cursor-pointer active:scale-[0.98]"
            >
              Volver al inicio
            </Link>
          </div>
        </div>
      </main>

      <Footer businessInfo={businessInfo} />
    </div>
  )
}
