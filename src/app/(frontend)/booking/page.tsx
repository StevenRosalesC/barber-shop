import React from 'react'
import { cookies } from 'next/headers'
import type { Metadata } from 'next'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { buildBookingMetadata, getBusinessInfo } from '@/lib/seo'
import { getBookingMinLeadTimeMinutes } from '@/lib/availability'
import { VERIFIED_EMAIL_COOKIE_NAME, verifyEmailCookieValue } from '@/lib/bookingAuth'
import { Navbar } from '@/components/landing/Navbar'
import { Footer } from '@/components/landing/Footer'
import { BookingWizard } from '@/components/booking/BookingWizard'
import type { ServiceItem } from '@/types/landing'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const businessInfo = await getBusinessInfo()
  return buildBookingMetadata(businessInfo)
}

interface BookingPageProps {
  searchParams: Promise<{
    service?: string
  }>
}

export default async function BookingPage({ searchParams }: BookingPageProps) {
  const resolvedParams = await searchParams
  const preselectedServiceId = resolvedParams?.service || null

  const payloadConfig = await config
  const payload = await getPayload({ config: payloadConfig })

  let activeServices: ServiceItem[] = []
  let activeBarbers: any[] = []
  let initialVerifiedEmail: string | null = null
  let initialClientName: string | null = null
  let initialClientPhone: string | null = null
  const businessInfo = await getBusinessInfo()

  try {
    const cookieStore = await cookies()
    const verifiedEmailCookie = cookieStore.get(VERIFIED_EMAIL_COOKIE_NAME)?.value
    initialVerifiedEmail = verifyEmailCookieValue(verifiedEmailCookie)

    // 1. Fetch active services, barbers, and (if device verified) returning client profile
    const [servicesDocs, barbersDocs, clientRes] = await Promise.all([
      payload.find({
        collection: 'services',
        where: {
          active: { equals: true },
        },
        sort: 'order',
        limit: 20,
      }),
      payload.find({
        collection: 'barbers',
        where: {
          active: { equals: true },
        },
        limit: 10,
      }),
      initialVerifiedEmail
        ? payload.find({
            collection: 'clients',
            where: {
              email: { equals: initialVerifiedEmail },
            },
            limit: 1,
            overrideAccess: true,
          })
        : Promise.resolve(null),
    ])

    const verifiedClient = clientRes?.docs?.[0]
    if (verifiedClient) {
      initialClientName = verifiedClient.name || null
      initialClientPhone = verifiedClient.phone || null
    }

    activeServices = (servicesDocs.docs || []).map((doc: any) => ({
      id: doc.id,
      name: doc.name,
      duration: doc.duration,
      price: doc.price,
      description: doc.description,
    }))

    activeBarbers = (barbersDocs.docs || []).map((doc: any) => ({
      id: doc.id,
      name: doc.name,
      bio: doc.bio,
      photo: doc.photo,
    }))
  } catch (err) {
    console.error('Error fetching booking data:', err)
  }

  return (
    <div className="min-h-[100dvh] bg-atelier-bg text-atelier-text selection:bg-atelier-gold selection:text-stone-950 font-sans flex flex-col justify-between">
      {/* Navbar */}
      <Navbar
        brandName={businessInfo?.brandName}
        logo={businessInfo?.logo}
        showBrandName={businessInfo?.showBrandNameInNav ?? true}
      />

      {/* Main Content Area */}
      <main className="flex-1 pt-24 sm:pt-28 pb-16 sm:pb-20 px-4 sm:px-6 lg:px-10">
        <BookingWizard
          initialServices={activeServices}
          barbers={activeBarbers}
          businessInfo={businessInfo}
          initialServiceId={preselectedServiceId}
          minLeadTimeMinutes={getBookingMinLeadTimeMinutes()}
          initialVerifiedEmail={initialVerifiedEmail}
          initialClientName={initialClientName}
          initialClientPhone={initialClientPhone}
        />
      </main>

      {/* Footer */}
      <Footer businessInfo={businessInfo} isBookingPage />
    </div>
  )
}
