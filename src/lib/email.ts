function getDefaultPrivacyUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.DOMAIN ? `https://${process.env.DOMAIN}` : '') ||
    'http://localhost:3000'
  const normalized = raw.startsWith('http://') || raw.startsWith('https://') ? raw : `https://${raw}`
  return `${normalized.replace(/\/+$/, '')}/privacidad`
}

export interface SendAppointmentEmailParams {
  payload: any
  brandName?: string
  businessAddress?: string
  clientName: string
  clientEmail: string
  clientPhone: string
  barberName: string
  barberEmail?: string | null
  serviceName: string
  servicePrice: number
  serviceDuration: number
  date: string
  time: string
  notes?: string | null
  googleCalendarUrl?: string
  loyalty?: {
    stamps: number
    stampsGoal: number
    rewardTitle: string
    cardUrl: string
  }
}

export async function sendBookingEmails(params: SendAppointmentEmailParams): Promise<void> {
  const {
    payload,
    brandName = 'Barbershop',
    businessAddress = 'Consulta nuestra dirección en la web',
    clientName,
    clientEmail,
    clientPhone,
    barberName,
    barberEmail,
    serviceName,
    servicePrice,
    serviceDuration,
    date,
    time,
    notes,
    googleCalendarUrl,
    loyalty,
  } = params

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@barbershop.local'
  const barberRecipient = barberEmail && barberEmail.trim() ? barberEmail.trim() : adminEmail

  const loyaltyHtml =
    loyalty && loyalty.cardUrl
      ? `
        <div class="loyalty-box">
          <div class="loyalty-label">Tarjeta de Fidelidad</div>
          <div class="loyalty-progress">${Math.min(loyalty.stamps, loyalty.stampsGoal)} / ${loyalty.stampsGoal} sellos acumulados</div>
          <p class="loyalty-text">
            Al completarse tu visita en el local se acreditará +1 sello automáticamente hacia tu recompensa: <strong>${loyalty.rewardTitle}</strong>.
          </p>
          <a href="${loyalty.cardUrl}" target="_blank" class="btn-secondary">Ver mi tarjeta de fidelidad</a>
        </div>
      `
      : ''

  // 1. Email to Client
  try {
    await payload.sendEmail({
      to: clientEmail,
      subject: `Confirmación de Turno: ${serviceName} — ${brandName}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0e0e10; color: #e5e1e4; margin: 0; padding: 24px; }
            .card { max-width: 540px; margin: 0 auto; background-color: #131315; border: 1px solid #2b2926; border-radius: 6px; overflow: hidden; }
            .header { padding: 32px 28px 20px; border-bottom: 1px solid #201f22; }
            .badge { display: inline-block; padding: 4px 10px; background-color: #2b2012; color: #d49b42; font-size: 11px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; border-radius: 2px; }
            .title { font-size: 22px; font-weight: 700; color: #ffffff; margin: 12px 0 6px; }
            .subtitle { font-size: 14px; color: #a38c7c; line-height: 1.5; margin: 0; }
            .content { padding: 28px; }
            .info-grid { background-color: #1c1b1d; border: 1px solid #2b2926; border-radius: 4px; padding: 20px; margin-bottom: 20px; }
            .info-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #2a2a2c; font-size: 14px; }
            .info-row:last-child { border-bottom: none; }
            .info-label { color: #a38c7c; }
            .info-value { color: #ffffff; font-weight: 600; text-align: right; }
            .loyalty-box { background-color: #191612; border: 1px solid #4d3b1e; border-radius: 4px; padding: 18px 20px; margin-top: 20px; }
            .loyalty-label { font-size: 10px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: #d49b42; }
            .loyalty-progress { font-size: 18px; font-weight: 700; color: #ffffff; margin: 6px 0; }
            .loyalty-text { font-size: 13px; color: #b9c8de; line-height: 1.5; margin: 0 0 14px; }
            .btn { display: block; text-align: center; background-color: #d49b42; color: #0e0e10; font-weight: 700; font-size: 13px; text-transform: uppercase; letter-spacing: 0.08em; padding: 14px 24px; text-decoration: none; border-radius: 2px; margin-top: 20px; }
            .btn-secondary { display: inline-block; text-align: center; background-color: #2b2012; color: #d49b42; border: 1px solid #d49b42; font-weight: 700; font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; padding: 10px 18px; text-decoration: none; border-radius: 2px; }
            .footer { padding: 20px 28px 28px; font-size: 12px; color: #706862; text-align: center; border-top: 1px solid #201f22; }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="header">
              <span class="badge">Turno Confirmado</span>
              <h1 class="title">Te esperamos, ${clientName}</h1>
              <p class="subtitle">Tu cita ha sido agendada con éxito en el sistema. Tu barbero y sillón estarán listos a tu llegada.</p>
            </div>
            <div class="content">
              <div class="info-grid">
                <div class="info-row">
                  <span class="info-label">Servicio</span>
                  <span class="info-value">${serviceName} ($${servicePrice} USD)</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Duración</span>
                  <span class="info-value">${serviceDuration} minutos</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Barbero</span>
                  <span class="info-value">${barberName}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Fecha y Hora</span>
                  <span class="info-value">${date} a las ${time}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Ubicación</span>
                  <span class="info-value">${businessAddress}</span>
                </div>
              </div>

              ${loyaltyHtml}

              ${
                googleCalendarUrl
                  ? `<a href="${googleCalendarUrl}" target="_blank" class="btn">Añadir a Google Calendar</a>`
                  : ''
              }
            </div>
            <div class="footer">
              ${brandName} — Santuario de corte y afeitado tradicional.<br>
              Si necesitas cancelar o reprogramar, por favor avísanos con al menos 2 horas de anticipación.<br>
              <a href="${getDefaultPrivacyUrl()}" target="_blank" style="color:#d49b42;text-decoration:underline;display:inline-block;margin-top:8px;">Política de Privacidad</a>
            </div>
          </div>
        </body>
        </html>
      `,
    })
  } catch (err) {
    console.error('Failed to send confirmation email to client:', err)
  }

  // 2. Email to Barber / Admin
  try {
    await payload.sendEmail({
      to: barberRecipient,
      subject: `Nueva Cita: ${clientName} — ${date} a las ${time} (${serviceName})`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #0e0e10; color: #e5e1e4; margin: 0; padding: 24px; }
            .card { max-width: 540px; margin: 0 auto; background-color: #131315; border: 1px solid #2b2926; border-radius: 6px; padding: 28px; }
            .badge { display: inline-block; padding: 4px 10px; background-color: #172554; color: #60a5fa; font-size: 11px; font-weight: 700; text-transform: uppercase; border-radius: 2px; }
            .title { font-size: 20px; font-weight: 700; color: #ffffff; margin: 12px 0 6px; }
            .list { background-color: #1c1b1d; border: 1px solid #2b2926; border-radius: 4px; padding: 16px; margin: 20px 0; }
            .item { font-size: 14px; padding: 6px 0; }
            .label { color: #a38c7c; }
            .value { color: #ffffff; font-weight: 600; }
          </style>
        </head>
        <body>
          <div class="card">
            <span class="badge">Aviso de Nuevo Turno</span>
            <h2 class="title">Hola ${barberName}, tienes una nueva reserva</h2>
            <div class="list">
              <div class="item"><span class="label">Cliente:</span> <span class="value">${clientName}</span></div>
              <div class="item"><span class="label">Teléfono:</span> <span class="value">${clientPhone}</span></div>
              <div class="item"><span class="label">Email:</span> <span class="value">${clientEmail}</span></div>
              <div class="item"><span class="label">Servicio:</span> <span class="value">${serviceName} (${serviceDuration}m)</span></div>
              <div class="item"><span class="label">Horario:</span> <span class="value">${date} a las ${time}</span></div>
              ${notes ? `<div class="item"><span class="label">Notas:</span> <span class="value">${notes}</span></div>` : ''}
            </div>
            <p style="font-size: 12px; color: #706862;">Esta notificación fue enviada automáticamente por ${brandName} (BarberOS).</p>
          </div>
        </body>
        </html>
      `,
    })
  } catch (err) {
    console.error('Failed to send notification email to barber/admin:', err)
  }
}

export interface SendVisitCompletedEmailParams {
  payload: any
  brandName?: string
  clientName: string
  clientEmail: string
  serviceName?: string
  barberName?: string
  bookingUrl?: string
  googleReviewUrl?: string | null
  loyalty?: {
    stamps: number
    stampsGoal: number
    rewardTitle: string
    rewardDescription?: string
    totalVisits: number
    rewardsRedeemed: number
    cardUrl: string
  } | null
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/**
 * Build email-client-safe HTML for the post-visit thank-you email with an embedded visual loyalty card.
 */
export function buildVisitCompletedEmailHtml(
  params: Omit<SendVisitCompletedEmailParams, 'payload' | 'clientEmail'>,
): string {
  const {
    brandName = 'Barbershop',
    clientName,
    serviceName,
    barberName,
    bookingUrl,
    googleReviewUrl,
    loyalty,
  } = params

  const safeBrand = escapeHtml(brandName)
  const safeClient = escapeHtml(clientName)
  const safeService = serviceName ? escapeHtml(serviceName) : ''
  const safeBarber = barberName ? escapeHtml(barberName) : ''

  let loyaltyCardHtml = ''

  if (loyalty) {
    const goal = Math.max(2, Math.floor(loyalty.stampsGoal || 5))
    const stamps = Math.max(0, Math.floor(loyalty.stamps || 0))
    const filled = Math.min(stamps, goal)
    const isRewardReady = stamps >= goal
    const remaining = isRewardReady ? 0 : goal - stamps
    const progressPercent = Math.min(100, Math.round((filled / goal) * 100))
    const safeRewardTitle = escapeHtml(loyalty.rewardTitle)

    // Render rows of up to 5 stamp circles using HTML tables for maximum email-client compatibility
    const perRow = goal <= 5 ? goal : goal === 6 ? 6 : 5
    const rows: string[] = []
    for (let rowStart = 0; rowStart < goal; rowStart += perRow) {
      const cells: string[] = []
      const rowEnd = Math.min(rowStart + perRow, goal)
      for (let i = rowStart; i < rowEnd; i++) {
        const isFilled = i < filled
        const isLast = i === goal - 1
        const circleStyle = isFilled
          ? 'background-color:#d49b42;border:2px solid #d49b42;color:#0e0e10;font-weight:700;'
          : isLast
          ? 'background-color:#131315;border:1px dashed #d49b42;color:#d49b42;font-weight:700;'
          : 'background-color:#131315;border:1px solid #353438;color:#7f8a9c;font-weight:600;'
        const symbol = isFilled ? '&#10003;' : isLast ? '&#9733;' : `${i + 1}`
        const caption = isFilled ? 'Listo' : isLast ? 'Premio' : `#${i + 1}`

        cells.push(`
          <td align="center" style="padding:6px 4px;">
            <div style="width:40px;height:40px;line-height:38px;border-radius:50%;text-align:center;font-size:15px;margin:0 auto;${circleStyle}">
              ${symbol}
            </div>
            <div style="font-size:10px;color:#8d96a5;margin-top:5px;letter-spacing:0.04em;">
              ${caption}
            </div>
          </td>
        `)
      }
      rows.push(`<tr>${cells.join('')}</tr>`)
    }

    const statusBadge = isRewardReady
      ? `<span style="display:inline-block;padding:5px 10px;background-color:#d49b42;color:#0e0e10;font-size:10px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;border-radius:3px;">&#9733; Recompensa Lista</span>`
      : `<span style="font-size:20px;font-weight:700;color:#d49b42;">${filled}<span style="font-size:13px;color:#8d96a5;font-weight:400;">/${goal}</span></span>`

    const statusMessage = isRewardReady
      ? `&#161;Felicidades! Completaste tus <strong>${goal} visitas</strong> y desbloqueaste: <strong style="color:#d49b42;">${safeRewardTitle}</strong>. Muestra tu tarjeta en recepci&#243;n en tu pr&#243;xima cita para canjearla.`
      : `Acreditamos <strong>+1 sello</strong> por tu visita de hoy. ${
          remaining === 1
            ? `&#161;Solo te falta <strong>1 visita m&#225;s</strong> para desbloquear <strong style="color:#d49b42;">${safeRewardTitle}</strong>!`
            : `Te faltan <strong>${remaining} visitas</strong> para desbloquear <strong style="color:#d49b42;">${safeRewardTitle}</strong>.`
        }`

    loyaltyCardHtml = `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#191714;border:1px solid ${
        isRewardReady ? '#d49b42' : '#4a3a20'
      };border-radius:6px;margin:24px 0 20px;">
        <tr>
          <td style="padding:22px 22px 18px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td valign="top">
                  <div style="font-size:10px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#d49b42;">
                    &#9813; Tarjeta de Fidelidad
                  </div>
                  <div style="font-size:17px;font-weight:600;color:#ffffff;margin-top:4px;">
                    ${safeClient}
                  </div>
                  <div style="font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#8d96a5;margin-top:2px;">
                    ${safeBrand}
                  </div>
                </td>
                <td align="right" valign="top">
                  ${statusBadge}
                </td>
              </tr>
            </table>

            <!-- Stamps Grid -->
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:18px 0 14px;">
              ${rows.join('')}
            </table>

            <!-- Progress Bar -->
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#262428;border-radius:99px;height:6px;margin-bottom:16px;">
              <tr>
                <td style="width:${progressPercent}%;background-color:#d49b42;border-radius:99px;height:6px;font-size:0;line-height:0;">&nbsp;</td>
                <td style="height:6px;font-size:0;line-height:0;">&nbsp;</td>
              </tr>
            </table>

            <!-- Reward Details -->
            <div style="background-color:#111113;border:1px solid #2b2926;border-radius:4px;padding:14px 16px;font-size:13px;line-height:1.55;color:#cfd6e3;">
              ${statusMessage}
            </div>

            <!-- Stats & CTA -->
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:16px;">
              <tr>
                <td style="font-size:11px;color:#8d96a5;">
                  Visitas totales: <strong style="color:#ffffff;">${loyalty.totalVisits}</strong>
                  &nbsp;&middot;&nbsp;
                  Canjes: <strong style="color:#ffffff;">${loyalty.rewardsRedeemed}</strong>
                </td>
              </tr>
              <tr>
                <td style="padding-top:16px;">
                  <a href="${loyalty.cardUrl}" target="_blank" style="display:block;text-align:center;background-color:#d49b42;color:#0e0e10;font-weight:700;font-size:12px;text-transform:uppercase;letter-spacing:0.1em;padding:13px 20px;text-decoration:none;border-radius:3px;">
                    Ver mi tarjeta de fidelidad en la web
                  </a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    `
  }

  const visitSummary =
    safeService || safeBarber
      ? `<p style="font-size:13px;color:#b9c8de;margin:0 0 8px;line-height:1.5;">
          ${safeService ? `Servicio realizado: <strong style="color:#ffffff;">${safeService}</strong>` : ''}
          ${safeService && safeBarber ? ' &middot; ' : ''}
          ${safeBarber ? `Atendido por: <strong style="color:#ffffff;">${safeBarber}</strong>` : ''}
        </p>`
      : ''

  const hasCustomGoogleReview =
    Boolean(googleReviewUrl) &&
    googleReviewUrl !== 'https://maps.google.com' &&
    googleReviewUrl !== 'https://maps.google.com/'

  return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="margin:0;padding:24px 14px;background-color:#0e0e10;color:#e5e1e4;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background-color:#131315;border:1px solid #2b2926;border-radius:6px;overflow:hidden;">
        <tr>
          <td style="padding:30px 26px 20px;border-bottom:1px solid #201f22;">
            <span style="display:inline-block;padding:4px 10px;background-color:#2b2012;color:#d49b42;font-size:10px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;border-radius:2px;">
              Visita Completada
            </span>
            <h1 style="font-size:22px;font-weight:700;color:#ffffff;margin:14px 0 8px;line-height:1.25;">
              &#161;Gracias por tu visita, ${safeClient}!
            </h1>
            <p style="font-size:14px;color:#b9c8de;line-height:1.55;margin:0;">
              Fue un placer atenderte en <strong style="color:#ffffff;">${safeBrand}</strong>. Esperamos que hayas disfrutado la experiencia.
            </p>
          </td>
        </tr>
        <tr>
          <td style="padding:22px 26px 28px;">
            ${visitSummary}
            ${loyaltyCardHtml}

            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:8px;">
              ${
                bookingUrl
                  ? `<tr>
                      <td style="padding-top:8px;">
                        <a href="${bookingUrl}" target="_blank" style="display:block;text-align:center;background-color:#201f22;color:#e5e1e4;border:1px solid #353438;font-weight:600;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;padding:12px 20px;text-decoration:none;border-radius:3px;">
                          Reservar pr&#243;xima cita
                        </a>
                      </td>
                    </tr>`
                  : ''
              }
              ${
                hasCustomGoogleReview
                  ? `<tr>
                      <td align="center" style="padding-top:14px;">
                        <a href="${googleReviewUrl}" target="_blank" style="font-size:12px;color:#d49b42;text-decoration:underline;">
                          &#191;Te gust&#243; tu corte? D&#233;janos una rese&#241;a en Google
                        </a>
                      </td>
                    </tr>`
                  : ''
              }
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:18px 26px 24px;font-size:12px;color:#706862;text-align:center;border-top:1px solid #201f22;line-height:1.5;">
            ${safeBrand} &mdash; Gracias por confiar en nosotros.<br>
            Guarda el enlace de tu tarjeta de fidelidad para consultar tus sellos cuando quieras.<br>
            <a href="${getDefaultPrivacyUrl()}" target="_blank" style="color:#d49b42;text-decoration:underline;display:inline-block;margin-top:8px;">Pol&#237;tica de Privacidad</a>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `
}

export async function sendVisitCompletedEmail(params: SendVisitCompletedEmailParams): Promise<void> {
  const { payload, brandName = 'Barbershop', clientEmail, loyalty } = params

  if (!clientEmail || !clientEmail.trim()) return

  const isRewardReady = Boolean(loyalty && loyalty.stamps >= loyalty.stampsGoal)
  const subject = isRewardReady
    ? `¡Gracias por tu visita! Desbloqueaste tu recompensa — ${brandName}`
    : loyalty
    ? `¡Gracias por tu visita! Sumaste un sello (${Math.min(loyalty.stamps, loyalty.stampsGoal)}/${loyalty.stampsGoal}) — ${brandName}`
    : `¡Gracias por tu visita! — ${brandName}`

  try {
    await payload.sendEmail({
      to: clientEmail.trim(),
      subject,
      html: buildVisitCompletedEmailHtml(params),
    })
  } catch (err) {
    console.error('Failed to send visit completed email to client:', err)
  }
}

export interface SendBookingOtpEmailParams {
  payload: any
  brandName?: string
  clientEmail: string
  code: string
  expiresInMinutes?: number
}

/**
 * Build email-client-safe HTML for the 6-digit booking email verification code.
 */
export function buildBookingOtpEmailHtml(params: {
  brandName?: string
  code: string
  expiresInMinutes?: number
}): string {
  const { brandName = 'Barbershop', code, expiresInMinutes = 10 } = params
  const safeBrand = escapeHtml(brandName)
  const safeCode = escapeHtml(code)

  return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="margin:0;padding:24px 14px;background-color:#0e0e10;color:#e5e1e4;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:500px;margin:0 auto;background-color:#131315;border:1px solid #2b2926;border-radius:6px;overflow:hidden;">
        <tr>
          <td style="padding:28px 26px 18px;border-bottom:1px solid #201f22;">
            <span style="display:inline-block;padding:4px 10px;background-color:#2b2012;color:#d49b42;font-size:10px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;border-radius:2px;">
              Verificaci&#243;n de Correo
            </span>
            <h1 style="font-size:20px;font-weight:700;color:#ffffff;margin:14px 0 8px;">
              Tu c&#243;digo de confirmaci&#243;n
            </h1>
            <p style="font-size:13px;color:#b9c8de;line-height:1.55;margin:0;">
              Ingresa el siguiente c&#243;digo en <strong style="color:#ffffff;">${safeBrand}</strong> para confirmar tu reserva y vincular tu tarjeta de fidelidad en este dispositivo.
            </p>
          </td>
        </tr>
        <tr>
          <td align="center" style="padding:26px;">
            <div style="display:inline-block;padding:16px 32px;background-color:#1c1b1d;border:1px solid #d49b42;border-radius:6px;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:32px;font-weight:800;letter-spacing:0.28em;color:#d49b42;">
              ${safeCode}
            </div>
            <p style="font-size:12px;color:#8d96a5;margin:16px 0 0;line-height:1.5;">
              Este c&#243;digo caduca en <strong style="color:#ffffff;">${expiresInMinutes} minutos</strong> y solo puede utilizarse una vez.
            </p>
          </td>
        </tr>
        <tr>
          <td style="padding:16px 26px 22px;font-size:11px;color:#706862;text-align:center;border-top:1px solid #201f22;line-height:1.5;">
            Si no solicitaste una reserva en ${safeBrand}, puedes ignorar este mensaje.<br>
            <a href="${getDefaultPrivacyUrl()}" target="_blank" style="color:#d49b42;text-decoration:underline;display:inline-block;margin-top:6px;">Pol&#237;tica de Privacidad</a>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `
}

export async function sendBookingOtpEmail(params: SendBookingOtpEmailParams): Promise<void> {
  const { payload, brandName = 'Barbershop', clientEmail, code, expiresInMinutes = 10 } = params

  await payload.sendEmail({
    to: clientEmail.trim(),
    subject: `${code} es tu código de verificación — ${brandName}`,
    html: buildBookingOtpEmailHtml({ brandName, code, expiresInMinutes }),
  })
}
