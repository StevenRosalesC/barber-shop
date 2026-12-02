'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { GiftIcon as Gift, CheckCircleIcon as CheckCircle } from '@phosphor-icons/react'

interface RedeemRewardButtonProps {
  token: string
  stampsGoal: number
  rewardTitle: string
}

export function RedeemRewardButton({
  token,
  stampsGoal,
  rewardTitle,
}: RedeemRewardButtonProps) {
  const router = useRouter()
  const [confirming, setConfirming] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const handleRedeem = async () => {
    setError(null)
    setLoading(true)

    try {
      const res = await fetch('/api/loyalty/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'No se pudo canjear la recompensa.')
      }

      setSuccess(`Recompensa "${rewardTitle}" canjeada correctamente.`)
      setConfirming(false)
      router.refresh()
    } catch (err: any) {
      setError(err.message || 'Ocurrió un error al canjear.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-atelier-surface-low border border-atelier-gold/40 rounded-sm p-5 space-y-3 text-left">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-atelier-gold">
        <Gift size={16} weight="bold" />
        <span>Acción de Staff (BarberOS)</span>
      </div>

      <p className="text-xs text-atelier-secondary font-light leading-relaxed">
        Este cliente cumplió la meta de {stampsGoal} sellos. Al canjear se descontarán {stampsGoal}{' '}
        sellos y se registrará el canje en su historial.
      </p>

      {error && (
        <div className="p-2.5 bg-red-950/40 border border-red-500/40 text-red-300 text-xs rounded-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="p-2.5 bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs rounded-sm flex items-center gap-2">
          <CheckCircle size={15} weight="bold" />
          <span>{success}</span>
        </div>
      )}

      {!confirming ? (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-atelier-gold hover:bg-atelier-gold-hover text-stone-950 font-semibold text-xs uppercase tracking-wider rounded-sm transition-colors cursor-pointer active:scale-[0.98]"
        >
          <Gift size={15} weight="bold" />
          <span>Canjear recompensa (-{stampsGoal} sellos)</span>
        </button>
      ) : (
        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            disabled={loading}
            onClick={handleRedeem}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-atelier-gold hover:bg-atelier-gold-hover text-stone-950 font-bold text-xs uppercase tracking-wider rounded-sm transition-colors cursor-pointer disabled:opacity-50"
          >
            {loading ? 'Canjeando...' : 'Confirmar canje'}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => setConfirming(false)}
            className="px-4 py-2.5 bg-atelier-surface-high hover:bg-atelier-surface-highest text-atelier-text text-xs font-medium rounded-sm border border-atelier-border transition-colors cursor-pointer"
          >
            Cancelar
          </button>
        </div>
      )}
    </div>
  )
}
