import type { Media } from '@/payload-types'

export interface NavLink {
  label: string
  href: string
}

export interface HeroSectionProps {
  title?: string | null
  subtitle?: string | null
  primaryCtaLabel?: string | null
  primaryCtaUrl?: string | null
  secondaryCtaLabel?: string | null
  secondaryCtaUrl?: string | null
  backgroundImage?: number | Media | string | null
  mobileImage?: number | Media | string | null
  emblemImage?: number | Media | string | null
}

export interface BusinessSchedule {
  id?: string | null
  days: string
  hours: string
}

export interface BusinessInfo {
  id?: number | string
  logo?: number | Media | string | null
  brandName?: string | null
  showBrandNameInNav?: boolean | null
  tagline?: string | null
  address?: string | null
  phone?: string | null
  whatsapp?: string | null
  email?: string | null
  googleMapsUrl?: string | null
  googleReviewUrl?: string | null
  schedules?: BusinessSchedule[] | null
  instagram?: string | null
  instagramUrl?: string | null
  seoTitle?: string | null
  seoDescription?: string | null
  seoKeywords?: string | null
  ogImage?: number | Media | string | null
  favicon?: number | Media | string | null
  loyaltyEnabled?: boolean | null
  loyaltyStampsGoal?: number | null
  loyaltyRewardTitle?: string | null
  loyaltyRewardDescription?: string | null
}

export interface NavbarProps {
  brandName?: string | null
  logo?: number | Media | string | null
  showBrandName?: boolean | null
}

export interface FooterProps {
  businessInfo?: BusinessInfo | null
  isBookingPage?: boolean
}

export interface ServiceItem {
  id: number | string
  name: string
  duration: number
  price: number
  description?: string | null
  category?: 'cortes' | 'barba' | 'rituales' | string | null
  isSignature?: boolean | null
}

export interface ServicesSectionProps {
  title?: string | null
  subtitle?: string | null
  services?: ServiceItem[] | null
}

export interface BentoItem {
  id?: string | null
  title: string
  description: string
  size?: 'standard' | 'large' | null
  tag?: string | null
  image?: number | Media | string | null
  icon?: string | null
  customIcon?: string | null
  metric?: string | null
}

export interface BentoSectionProps {
  title?: string | null
  subtitle?: string | null
  items?: BentoItem[] | null
}

export interface LookbookItem {
  id?: string | null
  styleTag?: string | null
  subtitle?: string | null
  image?: number | Media | string | null
}

export interface LookbookSectionProps {
  title?: string | null
  instagramHandle?: string | null
  instagramUrl?: string | null
  items?: LookbookItem[] | null
}

export interface TestimonialItem {
  id?: string | null
  author: string
  rating: number
  serviceDone?: string | null
  review: string
  roleOrVisits?: string | null
  timeAgo?: string | null
}

export interface TestimonialsSectionProps {
  title?: string | null
  googleReviewUrl?: string | null
  items?: TestimonialItem[] | null
}

export interface FaqItem {
  id?: string | null
  question: string
  answer: string
}

export interface FaqSectionProps {
  title?: string | null
  items?: FaqItem[] | null
}

export interface TrustItem {
  id?: string | null
  value: string
  label: string
  sublabel?: string | null
}

export interface TrustStripProps {
  enabled?: boolean | null
  items?: TrustItem[] | null
}
