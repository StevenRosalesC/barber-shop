'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { motion } from 'motion/react'
import {
  ScissorsIcon as Scissors,
  CrownIcon as Crown,
  CheckIcon as Check,
  CopyIcon as Copy,
  SparkleIcon as Sparkle,
  ArrowUpRightIcon as ArrowUpRight,
  ClockIcon as Clock,
} from '@phosphor-icons/react'
import { computeLoyaltyProgress } from '@/lib/loyalty'

export interface LoyaltyCardProps {
  brandName?: string | null
  clientName: string
  stamps: number
  stampsGoal: number
  rewardTitle: string
  rewardDescription?: string | null
  totalVisits?: number
  rewardsRedeemed?: number
  cardUrl?: string
  cardPath?: string
  hasPendingVisit?: boolean
  compact?: boolean
}

export function LoyaltyCard({
  brandName = 'Barbershop',
  clientName,
  stamps,
  stampsGoal,
  rewardTitle,
  rewardDescription,
  totalVisits = 0,
  rewardsRedeemed = 0,
  cardUrl,
  cardPath,
  hasPendingVisit = false,
  compact = false,
}: LoyaltyCardProps) {
  const [copied, setCopied] = useState(false)

  const progress = computeLoyaltyProgress(stamps, stampsGoal)
  const filledCount = Math.min(progress.currentStamps, progress.stampsGoal)
  const pendingSlotIndex =
    hasPendingVisit && !progress.isRewardReady ? filledCount : -1

  const handleCopyLink = async () => {
    const urlToCopy =
      cardUrl ||
      (typeof window !== 'undefined' && cardPath
        ? `${window.location.origin}${cardPath}`
        : typeof window !== 'undefined'
        ? window.location.href
        : '')

    if (!urlToCopy) return
    try {
      await navigator.clipboard.writeText(urlToCopy)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      // Clipboard API unavailable
    }
  }

  const gridColsClass =
    progress.stampsGoal <= 5
      ? 'grid-cols-5'
      : progress.stampsGoal === 6
      ? 'grid-cols-3 sm:grid-cols-6'
      : 'grid-cols-4 sm:grid-cols-5'

  return (
    <div
      className={`relative overflow-hidden rounded-sm border text-left transition-colors ${
        progress.isRewardReady
          ? 'border-atelier-gold/70 bg-gradient-to-br from-[#1f1a12] via-[#171619] to-[#121114] shadow-xl shadow-atelier-gold/10'
          : 'border-atelier-gold/30 bg-gradient-to-br from-[#1b191d] via-[#151417] to-[#101012] shadow-lg shadow-black/30'
      } ${compact ? 'p-5 sm:p-6 space-y-5' : 'p-6 sm:p-8 space-y-6'}`}
    >
      {/* Subtle metallic gold glow */}
      <div
        className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full opacity-20 blur-3xl"
        style={{ background: 'radial-gradient(circle, #d49b42 0%, transparent 70%)' }}
      />

      {/* Card Header */}
      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-atelier-gold">
              <Crown size={13} weight="fill" />
              <span>Tarjeta de Fidelidad</span>
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-medium text-atelier-text truncate">
            {clientName}
          </h3>
          <p className="text-[11px] uppercase tracking-wider text-atelier-secondary/60 font-light truncate">
            {brandName}
          </p>
        </div>

        <div className="shrink-0 text-right">
          {progress.isRewardReady ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-atelier-gold text-stone-950 text-[10px] font-bold uppercase tracking-wider">
              <Sparkle size={12} weight="fill" />
              <span>Recompensa lista</span>
            </span>
          ) : (
            <div className="inline-flex flex-col items-end">
              <span className="text-xl sm:text-2xl font-light text-atelier-gold tabular-nums leading-none">
                {filledCount}
                <span className="text-sm text-atelier-secondary/60">/{progress.stampsGoal}</span>
              </span>
              <span className="text-[10px] uppercase tracking-wider text-atelier-secondary/60 mt-1">
                sellos
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Stamps Grid */}
      <div className={`relative z-10 grid ${gridColsClass} gap-2.5 sm:gap-3 pt-1`}>
        {Array.from({ length: progress.stampsGoal }).map((_, idx) => {
          const isFilled = idx < filledCount
          const isPending = idx === pendingSlotIndex
          const isLastRewardSlot = idx === progress.stampsGoal - 1

          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                duration: 0.25,
                delay: idx * 0.04,
                ease: [0.23, 1, 0.32, 1],
              }}
              className="flex flex-col items-center gap-1.5"
            >
              <div
                className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center border transition-all ${
                  isFilled
                    ? 'bg-atelier-gold border-atelier-gold text-stone-950 shadow-md shadow-atelier-gold/20'
                    : isPending
                    ? 'bg-atelier-gold/10 border-dashed border-atelier-gold/80 text-atelier-gold'
                    : isLastRewardSlot
                    ? 'bg-atelier-surface-lowest/80 border-atelier-gold/30 text-atelier-gold/50'
                    : 'bg-atelier-surface-lowest/80 border-atelier-border text-atelier-secondary/40'
                }`}
              >
                {isFilled ? (
                  <Scissors size={18} weight="bold" />
                ) : isPending ? (
                  <Clock size={18} weight="bold" />
                ) : isLastRewardSlot ? (
                  <Crown size={18} weight="duotone" />
                ) : (
                  <span className="text-xs font-medium tabular-nums">{idx + 1}</span>
                )}
              </div>
              <span className="text-[10px] text-atelier-secondary/60 font-light">
                {isFilled
                  ? 'Listo'
                  : isPending
                  ? 'Pendiente'
                  : isLastRewardSlot
                  ? 'Premio'
                  : `#${idx + 1}`}
              </span>
            </motion.div>
          )
        })}
      </div>

      {/* Reward Info Banner */}
      <div className="relative z-10 rounded-sm bg-atelier-surface-lowest/80 border border-atelier-border/70 p-3.5 sm:p-4 space-y-1.5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="text-atelier-secondary/70 font-light">Recompensa:</span>
          <span className="font-semibold text-atelier-gold text-right">{rewardTitle}</span>
        </div>

        {progress.isRewardReady ? (
          <p className="text-xs text-atelier-text/90 font-light leading-relaxed">
            ¡Completaste tus {progress.stampsGoal} visitas! Muestra esta tarjeta en recepción en tu
            próxima cita para canjear tu beneficio.
          </p>
        ) : hasPendingVisit ? (
          <p className="text-xs text-atelier-secondary/80 font-light leading-relaxed">
            Tu sello se acredita automáticamente cuando tu cita se marque como completada en el
            local.{' '}
            {progress.remainingStamps === 1
              ? '¡Con esta visita desbloquearás tu recompensa!'
              : `Te faltan ${progress.remainingStamps} visitas para desbloquearla.`}
          </p>
        ) : (
          <p className="text-xs text-atelier-secondary/80 font-light leading-relaxed">
            {rewardDescription ||
              `Acumula ${progress.stampsGoal} visitas completadas para recibir tu recompensa. Te faltan ${progress.remainingStamps}.`}
          </p>
        )}
      </div>

      {/* Card Footer */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-atelier-border/40 text-xs">
        <div className="flex items-center gap-4 text-[11px] text-atelier-secondary/70 font-light tabular-nums">
          <span>
            Visitas: <strong className="text-atelier-text font-medium">{totalVisits}</strong>
          </span>
          <span>
            Canjes: <strong className="text-atelier-text font-medium">{rewardsRedeemed}</strong>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-atelier-surface-high hover:bg-atelier-surface-highest border border-atelier-border text-[11px] font-medium text-atelier-text transition-colors cursor-pointer active:scale-95"
          >
            {copied ? (
              <>
                <Check size={13} weight="bold" className="text-atelier-gold" />
                <span>Enlace copiado</span>
              </>
            ) : (
              <>
                <Copy size={13} />
                <span>Guardar enlace</span>
              </>
            )}
          </button>

          {compact && cardPath && (
            <Link
              href={cardPath}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-sm bg-atelier-gold/15 hover:bg-atelier-gold/25 border border-atelier-gold/40 text-[11px] font-semibold text-atelier-gold transition-colors cursor-pointer"
            >
              <span>Ver tarjeta</span>
              <ArrowUpRight size={13} weight="bold" />
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
