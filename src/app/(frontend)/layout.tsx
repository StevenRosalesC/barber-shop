import React from 'react'
import { Outfit } from 'next/font/google'
import type { Metadata, Viewport } from 'next'
import './styles.css'

const outfit = Outfit({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-outfit',
})

export const metadata: Metadata = {
  title: 'Barbershop | El estándar del buen corte y la precisión',
  description:
    'Santuario de corte y afeitado tradicional. Reserva tu turno en línea con maestros barberos. Técnica tradicional, navaja japonesa y puntualidad garantizada.',
}

export const viewport: Viewport = {
  themeColor: '#131315',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

export default async function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props

  return (
    <html lang="es" className={`${outfit.variable} dark`}>
      <body className="min-h-[100dvh] bg-atelier-bg text-atelier-text font-sans antialiased selection:bg-atelier-gold selection:text-stone-950">
        {children}
      </body>
    </html>
  )
}
