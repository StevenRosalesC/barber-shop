'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { PlusIcon as Plus, MinusIcon as Minus } from '@phosphor-icons/react'
import type { FaqItem, FaqSectionProps } from '@/types/landing'

export type { FaqItem, FaqSectionProps }

const defaultItems: FaqItem[] = [
  {
    question: '¿Es imprescindible reservar con anticipación?',
    answer:
      'Sí. Para resguardar la privacidad, la calma de la sala y garantizar cero tiempos de espera en sillón, operamos exclusivamente mediante turno agendado previamente en nuestro sistema digital.',
  },
  {
    question: '¿Qué métodos de pago son aceptados en la sala?',
    answer:
      'Aceptamos tarjetas de crédito y débito internacionales (Visa, Mastercard, American Express), transferencias bancarias directas, Apple Pay y efectivo contra factura electrónica en recepción.',
  },
  {
    question: '¿Cuál es la política de cancelación o reprogramación?',
    answer:
      'Puedes cancelar o modificar el horario de tu cita sin ningún cargo hasta 4 horas antes del turno desde el enlace de confirmación enviado a tu correo o escribiendo a nuestro concierge de WhatsApp.',
  },
  {
    question: '¿El atelier cuenta con estacionamiento privado o valet?',
    answer:
      'Disponemos de plazas de estacionamiento reservadas de cortesía en el subsuelo del edificio comercial, con seguridad privada las 24 horas y acceso directo por ascensor al Atelier.',
  },
]

export function FaqSection({
  title = 'Preguntas Frecuentes',
  items,
}: FaqSectionProps) {
  const displayItems = items && items.length > 0 ? items : defaultItems
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx)
  }

  return (
    <section id="faq" className="w-full bg-atelier-bg py-16 sm:py-32 px-4 sm:px-6 lg:px-10">
      <div className="max-w-4xl mx-auto space-y-8 sm:space-y-12">
        <div className="text-center space-y-2">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl uppercase tracking-tight text-atelier-text font-normal">
            {title}
          </h2>
          <p className="text-sm sm:text-base text-atelier-secondary/80 font-light">
            Información operativa para tu visita a nuestro Atelier.
          </p>
        </div>

        <div className="space-y-3">
          {displayItems.map((item, idx) => {
            const isOpen = openIndex === idx

            return (
              <div
                key={item.id || idx}
                className="bg-atelier-surface-low p-6 rounded-sm transition-colors border border-atelier-border/50"
              >
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  className="flex w-full items-center justify-between text-left group"
                >
                  <span className="text-base sm:text-lg font-medium text-atelier-text group-hover:text-atelier-gold transition-colors">
                    {item.question}
                  </span>
                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                    className="ml-4 flex h-8 w-8 shrink-0 items-center justify-center bg-atelier-surface-highest text-atelier-secondary group-hover:text-atelier-gold transition-colors rounded-sm"
                  >
                    {isOpen ? <Minus size={16} /> : <Plus size={16} />}
                  </motion.span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      key="content"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="pt-4 pr-4 sm:pr-10">
                        <p className="text-sm sm:text-base text-atelier-secondary/90 leading-relaxed font-light">
                          {item.answer}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
