import React from 'react'
import type { Metadata } from 'next'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { Navbar } from '@/components/landing/Navbar'
import { Footer } from '@/components/landing/Footer'
import { BookingWizard } from '@/components/booking/BookingWizard'
import type { ServiceItem, BusinessInfo } from '@/types/landing'

export const metadata: Metadata = {
  title: 'Reservar Turno | Barbershop & Grooming Atelier',
  description: 'Reserva tu turno en línea en minutos. Selecciona servicio, barbero y horario en tiempo real.',
}

export const dynamic = 'force-dynamic'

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
  let businessInfo: BusinessInfo | null = null

  try {
    // 1. Fetch active services
    const servicesDocs = await payload.find({
      collection: 'services',
      where: {
        active: { equals: true },
      },
      sort: 'order',
      limit: 20,
    })

    activeServices = (servicesDocs.docs || []).map((doc: any) => ({
      id: doc.id,
      name: doc.name,
      duration: doc.duration,
      price: doc.price,
      description: doc.description,
    }))

    // 2. Fetch active barbers
    const barbersDocs = await payload.find({
      collection: 'barbers',
      where: {
        active: { equals: true },
      },
      limit: 10,
    })

    activeBarbers = (barbersDocs.docs || []).map((doc: any) => ({
      id: doc.id,
      name: doc.name,
      bio: doc.bio,
      photo: doc.photo,
    }))

    // 3. Fetch centralized business info
    const businessData = await payload.findGlobal({
      slug: 'business-info',
      depth: 1,
    })
    businessInfo = (businessData as unknown as BusinessInfo) || null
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
        />
      </main>

      {/* Footer */}
      <Footer businessInfo={businessInfo} isBookingPage />
    </div>
  )
}
