import React from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { ShieldCheckIcon as ShieldCheck, ArrowLeftIcon as ArrowLeft } from '@phosphor-icons/react/dist/ssr'
import { getBusinessInfo, getSiteUrl } from '@/lib/seo'
import { Navbar } from '@/components/landing/Navbar'
import { Footer } from '@/components/landing/Footer'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const businessInfo = await getBusinessInfo()
  const brandName = businessInfo?.brandName?.trim() || 'Barbershop'
  const siteUrl = getSiteUrl()
  const title = 'Política de Privacidad'
  const description = `Conoce cómo ${brandName} recopila, utiliza y protege tus datos personales al reservar turnos en línea.`

  return {
    title,
    description,
    alternates: {
      canonical: '/privacidad',
    },
    openGraph: {
      type: 'website',
      locale: 'es_ES',
      siteName: brandName,
      title: `${title} | ${brandName}`,
      description,
      url: `${siteUrl}/privacidad`,
    },
  }
}

export default async function PrivacyPolicyPage() {
  const businessInfo = await getBusinessInfo()

  const brandName = businessInfo?.brandName?.trim() || 'Barbershop'
  const address = businessInfo?.address?.trim() || 'Consulta nuestra dirección en la página principal'
  const email = businessInfo?.email?.trim() || 'concierge@atelierbarbershop.com'
  const phone = businessInfo?.phone?.trim() || ''
  const loyaltyEnabled = businessInfo?.loyaltyEnabled !== false
  const lastUpdated = 'Diciembre 2026'

  return (
    <div className="min-h-[100dvh] bg-atelier-bg text-atelier-text selection:bg-atelier-gold selection:text-stone-950 font-sans flex flex-col justify-between">
      <Navbar
        brandName={businessInfo?.brandName}
        logo={businessInfo?.logo}
        showBrandName={businessInfo?.showBrandNameInNav ?? true}
      />

      <main className="flex-1 pt-28 sm:pt-32 pb-16 sm:pb-24 px-4 sm:px-6 lg:px-10">
        <article className="max-w-3xl mx-auto space-y-10">
          {/* Header */}
          <header className="space-y-4 border-b border-atelier-border/60 pb-8">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-atelier-secondary hover:text-atelier-gold transition-colors cursor-pointer"
            >
              <ArrowLeft size={14} />
              <span>Volver al inicio</span>
            </Link>

            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-atelier-gold pt-2">
              <ShieldCheck size={16} weight="fill" />
              <span>Legal &amp; Protección de Datos</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-light uppercase tracking-tight text-atelier-text">
              Política de Privacidad
            </h1>

            <p className="text-sm text-atelier-secondary font-light leading-relaxed">
              En <strong className="text-atelier-text font-medium">{brandName}</strong> valoramos tu
              privacidad y protegemos la información personal que compartes con nosotros al agendar
              tu cita o utilizar nuestra plataforma.
            </p>

            <p className="text-xs text-atelier-secondary/60 font-light">
              Última actualización: {lastUpdated}
            </p>
          </header>

          {/* Sections */}
          <div className="space-y-8 text-sm text-atelier-secondary font-light leading-relaxed">
            <section className="space-y-3">
              <h2 className="text-base sm:text-lg font-medium text-atelier-text">
                1. Responsable del tratamiento
              </h2>
              <p>
                El responsable del tratamiento de los datos recopilados a través de este sitio web es{' '}
                <strong className="text-atelier-text font-medium">{brandName}</strong>, ubicado en{' '}
                <span className="text-atelier-text">{address}</span>. Para cualquier consulta o
                solicitud sobre privacidad puedes contactarnos en{' '}
                <a
                  href={`mailto:${email}`}
                  className="text-atelier-gold hover:underline cursor-pointer"
                >
                  {email}
                </a>
                {phone ? (
                  <>
                    {' '}
                    o al teléfono{' '}
                    <a
                      href={`tel:${phone}`}
                      className="text-atelier-gold hover:underline cursor-pointer"
                    >
                      {phone}
                    </a>
                  </>
                ) : null}
                .
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-base sm:text-lg font-medium text-atelier-text">
                2. Datos personales que recopilamos
              </h2>
              <p>
                Al realizar una reserva en línea únicamente solicitamos los datos estrictamente
                necesarios para prestarte el servicio:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-atelier-secondary/90">
                <li>
                  <strong className="text-atelier-text font-medium">Datos de identificación y contacto:</strong>{' '}
                  nombre completo, correo electrónico y número de teléfono / WhatsApp.
                </li>
                <li>
                  <strong className="text-atelier-text font-medium">Datos de la reserva:</strong>{' '}
                  servicio seleccionado, barbero, fecha, hora y comentarios o preferencias opcionales
                  que nos indiques.
                </li>
                {loyaltyEnabled && (
                  <li>
                    <strong className="text-atelier-text font-medium">Historial de fidelidad:</strong>{' '}
                    número de visitas completadas, sellos acumulados y recompensas canjeadas asociadas
                    a tu perfil de cliente.
                  </li>
                )}
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-base sm:text-lg font-medium text-atelier-text">
                3. Finalidad del uso de tus datos
              </h2>
              <p>Utilizamos tu información exclusivamente para:</p>
              <ul className="list-disc pl-5 space-y-1.5 text-atelier-secondary/90">
                <li>Gestionar, confirmar, reprogramar o cancelar tus citas en el local.</li>
                <li>
                  Enviarte correos transaccionales con los detalles de tu reserva, recordatorios y
                  agradecimiento tras tu visita.
                </li>
                {loyaltyEnabled && (
                  <li>
                    Acreditar sellos en tu tarjeta digital de fidelidad al completarse cada visita y
                    permitir el canje de tus recompensas.
                  </li>
                )}
                <li>
                  Contactarte por teléfono o WhatsApp en caso de algún imprevisto o cambio de
                  horario relacionado con tu turno.
                </li>
              </ul>
              <p>
                <strong className="text-atelier-text font-medium">
                  No vendemos, alquilamos ni compartimos
                </strong>{' '}
                tus datos personales con terceros con fines publicitarios o comerciales.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-base sm:text-lg font-medium text-atelier-text">
                4. Proveedores tecnológicos, seguridad y cookies técnicas
              </h2>
              <p>
                Tus datos se almacenan en servidores protegidos con acceso restringido únicamente al
                personal autorizado de {brandName}. Para operar la plataforma utilizamos proveedores
                técnicos de infraestructura y envío de correos transaccionales bajo estrictas medidas
                de confidencialidad.
              </p>
              <p>
                Para proteger tu cuenta frente a suplantaciones y correos inválidos, verificamos tu
                correo electrónico mediante un código único de 6 dígitos al reservar por primera vez
                desde un dispositivo. Este sitio <strong className="text-atelier-text font-medium">no utiliza cookies publicitarias ni de rastreo de terceros</strong>; únicamente emplea cookies técnicas estrictamente necesarias (una cookie segura <code className="text-xs text-atelier-gold">HttpOnly</code> válida por 90 días para recordar tu correo verificado en ese dispositivo y la cookie de sesión del personal administrativo).
              </p>
              {loyaltyEnabled && (
                <p>
                  El enlace a tu tarjeta digital de fidelidad utiliza un identificador aleatorio
                  privado, no muestra tu correo ni teléfono públicamente, aplica cabeceras{' '}
                  <code className="text-xs text-atelier-gold">no-referrer</code> y{' '}
                  <code className="text-xs text-atelier-gold">no-store</code>, y está excluido de la
                  indexación en buscadores.
                </p>
              )}
            </section>

            <section className="space-y-3">
              <h2 className="text-base sm:text-lg font-medium text-atelier-text">
                5. Conservación de la información
              </h2>
              <p>
                Conservamos tu historial de citas y perfil de cliente mientras mantengas relación
                activa con nuestra barbería o hasta que nos solicites su eliminación, salvo
                obligaciones legales o administrativas aplicables.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-base sm:text-lg font-medium text-atelier-text">
                6. Tus derechos sobre tus datos
              </h2>
              <p>En cualquier momento puedes solicitar:</p>
              <ul className="list-disc pl-5 space-y-1.5 text-atelier-secondary/90">
                <li>Acceder a los datos personales que tenemos registrados sobre ti.</li>
                <li>Rectificar o actualizar información incorrecta (nombre, teléfono o correo).</li>
                <li>Eliminar tu perfil y datos personales de nuestra base de datos.</li>
              </ul>
              <p>
                Para ejercer cualquiera de estos derechos, escríbenos a{' '}
                <a
                  href={`mailto:${email}`}
                  className="text-atelier-gold hover:underline cursor-pointer"
                >
                  {email}
                </a>{' '}
                indicando tu nombre y el correo utilizado en tus reservas. Responderemos a la mayor
                brevedad posible.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-base sm:text-lg font-medium text-atelier-text">
                7. Cambios en esta Política de Privacidad
              </h2>
              <p>
                Podemos actualizar esta política ocasionalmente para reflejar mejoras en el servicio
                o cambios normativos. La versión vigente estará siempre disponible en esta misma
                página.
              </p>
            </section>
          </div>

          {/* Bottom Callout */}
          <div className="bg-atelier-surface-low border border-atelier-border rounded-sm p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-medium text-atelier-text">¿Tienes alguna duda adicional?</p>
              <p className="text-xs text-atelier-secondary/80 font-light">
                Escríbenos directamente o agenda tu próxima visita con total confianza.
              </p>
            </div>
            <Link
              href="/booking"
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 bg-atelier-gold hover:bg-atelier-gold-hover text-stone-950 font-semibold text-xs uppercase tracking-wider rounded-sm transition-colors cursor-pointer shrink-0 active:scale-[0.98]"
            >
              Reservar cita
            </Link>
          </div>
        </article>
      </main>

      <Footer businessInfo={businessInfo} />
    </div>
  )
}
