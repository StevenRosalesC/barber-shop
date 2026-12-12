import React from 'react'
import type { Metadata } from 'next'
import { getPayload } from 'payload'
import config from '@/payload.config'
import type { Service } from '@/payload-types'
import type { ServiceItem } from '@/types/landing'
import {
  buildBarberShopJsonLd,
  buildFaqJsonLd,
  buildHomeMetadata,
  getBusinessInfo,
  getLandingPage,
} from '@/lib/seo'
import { Navbar } from '@/components/landing/Navbar'
import { HeroSection } from '@/components/landing/HeroSection'
import { ServicesSection } from '@/components/landing/ServicesSection'
import { BentoSection } from '@/components/landing/BentoSection'
import { LookbookSection } from '@/components/landing/LookbookSection'
import { TestimonialsSection } from '@/components/landing/TestimonialsSection'
import { FaqSection } from '@/components/landing/FaqSection'
import { PreFooterCta } from '@/components/landing/PreFooterCta'
import { Footer } from '@/components/landing/Footer'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const [businessInfo, landingPage] = await Promise.all([getBusinessInfo(), getLandingPage()])
  return buildHomeMetadata(businessInfo, landingPage)
}

export default async function HomePage() {
  const payloadConfig = await config
  const payload = await getPayload({ config: payloadConfig })

  const [landingPage, businessInfo] = await Promise.all([getLandingPage(), getBusinessInfo()])
  let activeServices: ServiceItem[] = []

  try {
    const servicesData = await payload.find({
      collection: 'services',
      where: {
        active: {
          equals: true,
        },
      },
      sort: 'order',
      limit: 20,
    })

    if (servicesData?.docs?.length > 0) {
      activeServices = servicesData.docs.map((doc: Service) => ({
        id: doc.id,
        name: doc.name,
        duration: doc.duration,
        price: doc.price,
        description: doc.description,
      }))
    }
  } catch (err) {
    console.error('Error fetching Services collection:', err)
  }

  const hero = landingPage?.hero
  const bento = landingPage?.bentoExperience
  const featuredServices = landingPage?.featuredServices
  const lookbook = landingPage?.lookbook
  const testimonials = landingPage?.testimonials
  const faq = landingPage?.faq

  const barberShopJsonLd = buildBarberShopJsonLd({
    businessInfo,
    landingPage,
    services: activeServices,
  })
  const faqJsonLd = buildFaqJsonLd(faq?.items)

  return (
    <div className="min-h-[100dvh] bg-atelier-bg text-atelier-text selection:bg-atelier-gold selection:text-stone-950 font-sans">
      {/* Structured Data (JSON-LD) for Local SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(barberShopJsonLd).replace(/</g, '\\u003c'),
        }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(faqJsonLd).replace(/</g, '\\u003c'),
          }}
        />
      )}

      {/* 1. Header & Navigation */}
      <Navbar
        brandName={businessInfo?.brandName}
        logo={businessInfo?.logo}
        showBrandName={businessInfo?.showBrandNameInNav ?? true}
      />

      <main>
        {/* 2. Hero Section with Background Image, Emblem & Metrics */}
        <HeroSection
          title={hero?.title}
          subtitle={hero?.subtitle}
          primaryCtaLabel={hero?.primaryCtaLabel}
          primaryCtaUrl={hero?.primaryCtaUrl}
          secondaryCtaLabel={hero?.secondaryCtaLabel}
          secondaryCtaUrl={hero?.secondaryCtaUrl}
          backgroundImage={hero?.backgroundImage}
          mobileImage={hero?.mobileImage}
          emblemImage={hero?.emblemImage}
        />

        {/* 3. Services Catalog with Category Filters */}
        <ServicesSection
          title={featuredServices?.title}
          subtitle={featuredServices?.subtitle}
          services={activeServices.length > 0 ? activeServices : undefined}
        />

        {/* 4. Experience & Craft Asymmetrical Bento */}
        <BentoSection
          title={bento?.title}
          subtitle={bento?.subtitle}
          items={bento?.items}
        />

        {/* 5. Precision Editorial Lookbook */}
        <LookbookSection
          title={lookbook?.title}
          instagramHandle={businessInfo?.instagram}
          instagramUrl={businessInfo?.instagramUrl}
          items={lookbook?.items}
        />

        {/* 6. Verified Testimonials */}
        <TestimonialsSection
          title={testimonials?.title}
          googleReviewUrl={businessInfo?.googleReviewUrl || businessInfo?.googleMapsUrl}
          items={testimonials?.items}
        />

        {/* 7. Operational FAQ Accordion */}
        <FaqSection
          title={faq?.title}
          items={faq?.items}
        />

        {/* 8. Pre-Footer Call to Action Banner */}
        <PreFooterCta />
      </main>

      {/* 9. Minimalist Ground Footer */}
      <Footer businessInfo={businessInfo} />
    </div>
  )
}
