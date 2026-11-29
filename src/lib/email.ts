export interface SendAppointmentEmailParams {
  payload: any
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
}

export async function sendBookingEmails(params: SendAppointmentEmailParams): Promise<void> {
  const {
    payload,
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
  } = params

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@barbershop.local'
  const barberRecipient = barberEmail && barberEmail.trim() ? barberEmail.trim() : adminEmail

  // 1. Email to Client
  try {
    await payload.sendEmail({
      to: clientEmail,
      subject: `Confirmación de Turno: ${serviceName} — Limber Barbershop`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0e0e10; color: #e5e1e4; margin: 0; padding: 24px; }
            .card { max-width: 540px; margin: 0 auto; background-color: #131315; border: 1px solid #2b2926; border-radius: 6px; overflow: hidden; }
            .header { padding: 32px 28px 20px; border-bottom: 1px solid #201f22; }
            .badge { display: inline-block; padding: 4px 10px; background-color: #2b2012; color: #ca8100; font-size: 11px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; border-radius: 2px; }
            .title { font-size: 22px; font-weight: 700; color: #ffffff; margin: 12px 0 6px; }
            .subtitle { font-size: 14px; color: #a38c7c; line-height: 1.5; margin: 0; }
            .content { padding: 28px; }
            .info-grid { background-color: #1c1b1d; border: 1px solid #2b2926; border-radius: 4px; padding: 20px; margin-bottom: 24px; }
            .info-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #2a2a2c; font-size: 14px; }
            .info-row:last-child { border-bottom: none; }
            .info-label { color: #a38c7c; }
            .info-value { color: #ffffff; font-weight: 600; text-align: right; }
            .btn { display: block; text-align: center; background-color: #ca8100; color: #0e0e10; font-weight: 700; font-size: 13px; text-transform: uppercase; letter-spacing: 0.08em; padding: 14px 24px; text-decoration: none; border-radius: 2px; margin-top: 20px; }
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
                  <span class="info-value">Rio Seco</span>
                </div>
              </div>

              ${
                googleCalendarUrl
                  ? `<a href="${googleCalendarUrl}" target="_blank" class="btn">Añadir a Google Calendar</a>`
                  : ''
              }
            </div>
            <div class="footer">
              Limber Barbershop — Santuario de corte y afeitado tradicional.<br>
              Si necesitas cancelar o reprogramar, por favor avísanos con al menos 2 horas de anticipación.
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
            <p style="font-size: 12px; color: #706862;">Esta notificación fue enviada automáticamente por el sistema de reservas.</p>
          </div>
        </body>
        </html>
      `,
    })
  } catch (err) {
    console.error('Failed to send notification email to barber/admin:', err)
  }
}
