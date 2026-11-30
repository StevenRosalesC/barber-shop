'use client'

import React from 'react'
import { motion } from 'motion/react'
import {
  SparkleIcon as Sparkle,
  CoffeeIcon as Coffee,
  BeerBottleIcon as BeerBottle,
  ClockIcon as Clock,
  FlaskIcon as Flask,
  ScissorsIcon as Scissors,
  KnifeIcon as Knife,
  ShieldCheckIcon as ShieldCheck,
  CrownIcon as Crown,
  StarIcon as Star,
  TrophyIcon as Trophy,
  MusicNotesIcon as MusicNotes,
  FireIcon as Fire,
  ArmchairIcon as Armchair,
  PlantIcon as Plant,
  HeartIcon as Heart,
  CheckCircleIcon as CheckCircle,
  DropIcon as Drop,
  ShowerIcon as Shower,
  WineIcon as Wine,
  CookieIcon as Cookie,
  CalendarCheckIcon as CalendarCheck,
  HourglassIcon as Hourglass,
  LightningIcon as Lightning,
  MedalIcon as Medal,
} from '@phosphor-icons/react/dist/ssr'
import { Icon } from '@iconify/react'
import type { BentoItem, BentoSectionProps } from '@/types/landing'

export type { BentoItem, BentoSectionProps }

function RazorIcon({ size = 24, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M7 3h10v4H7z" />
      <path d="M12 7v4" />
      <path d="M14 13v6a2 2 0 1 1-4 0v-6a2 2 0 0 1 2-2h0a2 2 0 0 1 2 2z" />
    </svg>
  )
}

const ICON_MAP: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  'ph:sparkle': Sparkle,
  'sparkle': Sparkle,
  'ph:coffee': Coffee,
  'coffee': Coffee,
  'ph:beer-bottle': BeerBottle,
  'beer-bottle': BeerBottle,
  'ph:clock': Clock,
  'clock': Clock,
  'ph:flask': Flask,
  'flask': Flask,
  'ph:scissors': Scissors,
  'scissors': Scissors,
  'tabler:razor': RazorIcon,
  'razor': RazorIcon,
  'ph:knife': Knife,
  'knife': Knife,
  'ph:crown': Crown,
  'crown': Crown,
  'ph:star': Star,
  'star': Star,
  'ph:shield-check': ShieldCheck,
  'shield-check': ShieldCheck,
  'ph:trophy': Trophy,
  'trophy': Trophy,
  'ph:music-notes': MusicNotes,
  'music-notes': MusicNotes,
  'ph:fire': Fire,
  'fire': Fire,
  'ph:armchair': Armchair,
  'armchair': Armchair,
  'ph:plant': Plant,
  'plant': Plant,
  'ph:heart': Heart,
  'heart': Heart,
  'ph:check-circle': CheckCircle,
  'check-circle': CheckCircle,
  'ph:drop': Drop,
  'drop': Drop,
  'ph:shower': Shower,
  'shower': Shower,
  'ph:wine': Wine,
  'wine': Wine,
  'ph:cookie': Cookie,
  'cookie': Cookie,
  'ph:calendar-check': CalendarCheck,
  'calendar-check': CalendarCheck,
  'ph:hourglass': Hourglass,
  'hourglass': Hourglass,
  'ph:lightning': Lightning,
  'lightning': Lightning,
  'ph:medal': Medal,
  'medal': Medal,
}

const defaultItems: BentoItem[] = [
  {
    title: 'Toalla caliente y vaporización ozonizada',
    tag: 'Ritual térmico',
    icon: 'ph:sparkle',
    size: 'large',
    description:
      'Apertura milimétrica de folículos mediante vapor saturado con esencias de cedro y árbol de té. Ablandamiento capilar exhaustivo que permite un deslizamiento sin fricción de la navaja tradicional.',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuD47NyGMMqHbcPqQRSJney3b4HASzaki0nBzRrfDze7n549NS21yjhDxeu1AZjwfVNL1bmS4bUsU1QXi8f8IB-TbgxkizAcSyJgNAU542vU9T76Ap4t6JfyYVRZ6uZ7R5xQ7kB2gx4RArS7__1gtIw0gYTLgzdxgLrE5CmoVHjOGE58udha57nrA6b0Zf1Q4O9sPT5kfWebRsnDp_Nu7AVIW5Zg02VXLSJnZ_FSn7FA',
  },
  {
    title: 'Puntualidad absoluta',
    tag: 'Disciplina',
    icon: 'ph:clock',
    size: 'standard',
    metric: '00m',
    description:
      'Turnos calculados sin retrasos ni aglomeraciones. Tu sillón y barbero asignado te esperan exactamente a la hora programada.',
  },
  {
    title: 'Extractos botánicos puros',
    tag: 'Apothecary',
    icon: 'ph:flask',
    size: 'standard',
    metric: 'Pureza vegetal 100%',
    description:
      'Fórmulas hipoalergénicas artesanales libres de sulfatos y derivados del petróleo. Bálsamos con notas de tabaco rubio, vetiver y bergamota.',
  },
  {
    title: 'Café de origen y cerveza artesanal',
    tag: 'Cortesía Atelier',
    icon: 'ph:coffee',
    size: 'large',
    description:
      'Un momento de pausa antes o después de tu servicio. Degusta espressos de micro-lotes de altura o una selección de cerveza artesanal fría mientras disfrutas de nuestra selección musical analógica.',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAX-l8-47DTvsVTl8QKxsq350-7Q7fHkvoNzEZO3B8ONdcNCzrxBC7dV199iOI7gdOItYDBH6eXtmC_bZ9iuUdS6szvdycmJzsD2PGvPEQeU5ulK75Rph58z8kPGBDgKmR1OE8fXQMgx-lHQsbv9kqLMJClHPhMyv2eecVATl7fPDagsPcLnHcYEC-3cyaY9UCJv_ES4Al4BQRxXywEsgoBZNvRAk9qlHbcq9fhjfp0',
  },
]

function renderBentoIcon(item: BentoItem, index: number) {
  const rawKey = item.icon === 'custom' ? item.customIcon : item.icon
  const cleanKey = rawKey?.trim().toLowerCase()

  if (cleanKey && ICON_MAP[cleanKey]) {
    const IconComp = ICON_MAP[cleanKey]
    return <IconComp size={24} className="text-atelier-gold group-hover:text-atelier-accent transition-colors duration-200" />
  }

  // Fallback to Iconify client component if custom string is not in local icon map
  if (cleanKey) {
    return <Icon icon={cleanKey} className="w-6 h-6 text-atelier-gold group-hover:text-atelier-accent transition-colors duration-200" />
  }

  const text = `${item.title} ${item.tag || ''}`.toLowerCase()
  if (text.includes('toalla') || text.includes('vapor') || text.includes('termico')) {
    return <Sparkle size={24} className="text-atelier-gold group-hover:text-atelier-accent transition-colors duration-200" />
  }
  if (text.includes('cafe') || text.includes('cerveza') || text.includes('cortesia')) {
    return <Coffee size={24} className="text-atelier-gold group-hover:text-atelier-accent transition-colors duration-200" />
  }
  if (text.includes('puntualidad') || text.includes('tiempo') || text.includes('disciplina')) {
    return <Clock size={24} className="text-atelier-gold group-hover:text-atelier-accent transition-colors duration-200" />
  }
  if (text.includes('botanic') || text.includes('extract') || text.includes('apothecary')) {
    return <Flask size={24} className="text-atelier-gold group-hover:text-atelier-accent transition-colors duration-200" />
  }
  if (text.includes('calidad') || text.includes('producto') || text.includes('grado')) {
    return <CheckCircle size={24} className="text-atelier-gold group-hover:text-atelier-accent transition-colors duration-200" />
  }
  const fallbackIcons = [Sparkle, Clock, Flask, Coffee, CheckCircle]
  const IconComp = fallbackIcons[index % fallbackIcons.length]
  return <IconComp size={24} className="text-atelier-gold group-hover:text-atelier-accent transition-colors duration-200" />
}

export function BentoSection({
  title = 'La Experiencia Sensorial',
  subtitle = 'Un espacio concebido para desconectar del ritmo diario con técnica tradicional y máxima precisión.',
  items,
}: BentoSectionProps) {
  const displayItems = items && items.length > 0 ? items : defaultItems

  return (
    <section id="experiencia" className="w-full bg-atelier-surface-lowest py-16 sm:py-32 px-4 sm:px-6 lg:px-10">
      <div className="max-w-6xl mx-auto space-y-8 sm:space-y-12">
        <div className="space-y-2">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl uppercase tracking-tight text-atelier-text font-normal">
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm sm:text-base text-atelier-secondary/80 font-light max-w-2xl">
              {subtitle}
            </p>
          )}
        </div>

        {/* Asymmetrical Bento Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {displayItems.map((item, idx) => {
            const isWide = item.size === 'large'
            const mediaObj = typeof item.image === 'object' && item.image !== null ? item.image : null
            const imageUrl =
              typeof item.image === 'string'
                ? item.image
                : mediaObj && 'url' in mediaObj
                ? (mediaObj.url as string)
                : null

            const hasImage = Boolean(imageUrl)

            if (hasImage) {
              return (
                <motion.div
                  key={item.id || idx}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.35, delay: idx * 0.05, ease: [0.23, 1, 0.32, 1] }}
                  className={`${
                    isWide ? 'md:col-span-2' : 'md:col-span-1'
                  } relative group overflow-hidden bg-atelier-surface-low p-8 sm:p-10 flex flex-col justify-between min-h-[360px] rounded-sm`}
                >
                  <div className="absolute inset-0 opacity-25 group-hover:opacity-35 transition-opacity duration-300">
                    <img
                      src={imageUrl!}
                      alt={item.title}
                      className="w-full h-full object-cover filter saturate-50"
                      loading="lazy"
                    />
                  </div>
                  <div className="relative z-10 flex justify-between items-start">
                    {item.tag && (
                      <span className="text-xs font-medium px-3 py-1 bg-atelier-surface-highest/90 text-atelier-gold border border-atelier-gold/20 rounded-sm">
                        {item.tag}
                      </span>
                    )}
                    <div className="text-atelier-gold group-hover:text-atelier-accent transition-colors duration-200">
                      {renderBentoIcon(item, idx)}
                    </div>
                  </div>
                  <div className="relative z-10 max-w-lg mt-auto pt-10">
                    <h3 className="text-xl sm:text-2xl font-medium text-atelier-text mb-2">
                      {item.title}
                    </h3>
                    <p className="text-sm text-atelier-secondary leading-relaxed font-light">
                      {item.description}
                    </p>
                  </div>
                </motion.div>
              )
            }

            return (
              <motion.div
                key={item.id || idx}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.35, delay: idx * 0.05, ease: [0.23, 1, 0.32, 1] }}
                className={`${
                  isWide ? 'md:col-span-2' : 'md:col-span-1'
                } bg-atelier-surface-low p-8 flex flex-col justify-between rounded-sm`}
              >
                <div className="flex justify-between items-start">
                  {item.tag && (
                    <span className="text-xs font-medium px-3 py-1 bg-atelier-surface-highest text-atelier-gold border border-atelier-gold/20 rounded-sm">
                      {item.tag}
                    </span>
                  )}
                  <div className="text-atelier-gold group-hover:text-atelier-accent transition-colors duration-200">
                    {renderBentoIcon(item, idx)}
                  </div>
                </div>
                <div className="space-y-3 mt-8">
                  {item.metric && (
                    item.metric.includes('m') ? (
                      <div className="text-4xl font-light leading-none text-atelier-text tabular-nums">
                        {item.metric.replace('m', '')}
                        <span className="text-atelier-accent font-normal">m</span>
                      </div>
                    ) : (
                      <span className="text-xs font-medium text-atelier-accent block">
                        {item.metric}
                      </span>
                    )
                  )}
                  <h3 className="text-lg font-medium text-atelier-text">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-atelier-secondary/80 font-light leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
