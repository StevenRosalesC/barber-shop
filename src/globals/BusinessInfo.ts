import type { GlobalConfig } from 'payload'
import { isAdmin, isPublicRead } from '@/access'

export const BusinessInfo: GlobalConfig = {
  slug: 'business-info',
  label: {
    es: 'Información del Negocio',
    en: 'Business Info',
  },
  access: {
    read: isPublicRead,
    update: isAdmin,
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        // ==========================================
        // 1. Brand Identity
        // ==========================================
        {
          label: {
            es: 'Identidad & Marca',
            en: 'Brand Identity',
          },
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'brandName',
                  type: 'text',
                  defaultValue: 'Barbershop',
                  required: true,
                  label: {
                    es: 'Nombre del establecimiento',
                    en: 'Business name',
                  },
                  admin: { width: '50%' },
                },
                {
                  name: 'logo',
                  type: 'relationship',
                  relationTo: 'media',
                  label: {
                    es: 'Logotipo principal',
                    en: 'Main logo',
                  },
                  admin: {
                    width: '50%',
                    description: {
                      es: 'Logo para la barra de navegación (Navbar), pie de página (Footer) y tickets',
                      en: 'Logo displayed in Navbar, Footer, and confirmation tickets',
                    },
                  },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'showBrandNameInNav',
                  type: 'checkbox',
                  defaultValue: true,
                  label: {
                    es: 'Mostrar nombre junto al logo en la barra de navegación',
                    en: 'Show brand name next to logo in navbar',
                  },
                  admin: {
                    width: '50%',
                    description: {
                      es: 'Desmarca esta casilla si tu logotipo gráfico ya contiene el nombre',
                      en: 'Uncheck if your logo graphic already includes the business name',
                    },
                  },
                },
                {
                  name: 'tagline',
                  type: 'text',
                  defaultValue:
                    'Santuario de corte y afeitado tradicional. Precisión arquitectónica y cosmética artesanal para el caballero contemporáneo.',
                  label: {
                    es: 'Lema / Descripción corta (Tagline)',
                    en: 'Tagline / Short description',
                  },
                  admin: { width: '50%' },
                },
              ],
            },
          ],
        },

        // ==========================================
        // 2. Contact & Location
        // ==========================================
        {
          label: {
            es: 'Contacto & Ubicación',
            en: 'Contact & Location',
          },
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'phone',
                  type: 'text',
                  defaultValue: '+54 (11) 4892-9100',
                  label: {
                    es: 'Teléfono de contacto',
                    en: 'Contact phone',
                  },
                  admin: { width: '33%' },
                },
                {
                  name: 'whatsapp',
                  type: 'text',
                  defaultValue: '+54 9 11 4892-9100',
                  label: {
                    es: 'Número de WhatsApp',
                    en: 'WhatsApp number',
                  },
                  admin: { width: '33%' },
                },
                {
                  name: 'email',
                  type: 'email',
                  defaultValue: 'concierge@atelierbarbershop.com',
                  label: {
                    es: 'Correo electrónico de atención',
                    en: 'Contact email',
                  },
                  admin: { width: '34%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'address',
                  type: 'text',
                  defaultValue: 'Av. Libertador 4820, Suite 3B',
                  required: true,
                  label: {
                    es: 'Dirección física del local',
                    en: 'Physical address',
                  },
                  admin: { width: '33%' },
                },
                {
                  name: 'googleMapsUrl',
                  type: 'text',
                  defaultValue: 'https://maps.google.com',
                  label: {
                    es: 'Enlace a Google Maps (Ubicación)',
                    en: 'Google Maps location URL',
                  },
                  admin: { width: '33%' },
                },
                {
                  name: 'googleReviewUrl',
                  type: 'text',
                  defaultValue: 'https://maps.google.com',
                  label: {
                    es: 'Enlace para ver / dejar Reseñas en Google',
                    en: 'Google Maps review link',
                  },
                  admin: { width: '34%' },
                },
              ],
            },
          ],
        },

        // ==========================================
        // 3. Opening Hours
        // ==========================================
        {
          label: {
            es: 'Horarios de Atención',
            en: 'Opening Hours',
          },
          fields: [
            {
              name: 'schedules',
              type: 'array',
              label: {
                es: 'Franjas de horarios de atención',
                en: 'Opening hour ranges',
              },
              labels: {
                singular: { es: 'Horario', en: 'Schedule' },
                plural: { es: 'Horarios', en: 'Schedules' },
              },
              defaultValue: [
                { days: 'Lunes – Viernes', hours: '10:00 — 20:00' },
                { days: 'Sábados', hours: '09:00 — 19:00' },
                { days: 'Domingos', hours: 'Cerrado' },
              ],
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'days',
                      type: 'text',
                      required: true,
                      label: {
                        es: 'Días (ej. Lunes – Viernes, Sábados)',
                        en: 'Days (e.g. Monday – Friday)',
                      },
                      admin: { width: '50%' },
                    },
                    {
                      name: 'hours',
                      type: 'text',
                      required: true,
                      label: {
                        es: 'Horario (ej. 10:00 — 20:00 o Cerrado)',
                        en: 'Hours (e.g. 10:00 — 20:00 or Closed)',
                      },
                      admin: { width: '50%' },
                    },
                  ],
                },
              ],
            },
          ],
        },

        // ==========================================
        // 4. Social Media
        // ==========================================
        {
          label: {
            es: 'Redes Sociales',
            en: 'Social Media',
          },
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'instagram',
                  type: 'text',
                  defaultValue: '@atelier.barbershop',
                  label: {
                    es: 'Cuenta de Instagram (Handle, ej. @atelier.barbershop)',
                    en: 'Instagram handle',
                  },
                  admin: { width: '50%' },
                },
                {
                  name: 'instagramUrl',
                  type: 'text',
                  defaultValue: 'https://instagram.com',
                  label: {
                    es: 'URL del perfil de Instagram',
                    en: 'Instagram profile URL',
                  },
                  admin: { width: '50%' },
                },
              ],
            },
          ],
        },

        // ==========================================
        // 5. SEO & Metadata
        // ==========================================
        {
          label: {
            es: 'SEO & Metadatos',
            en: 'SEO & Metadata',
          },
          fields: [
            {
              name: 'seoTitle',
              type: 'text',
              label: {
                es: 'Título SEO (Meta Title)',
                en: 'SEO Title (Meta Title)',
              },
              admin: {
                description: {
                  es: 'Opcional. Si se deja vacío, se genera automáticamente con el nombre del establecimiento y el titular principal.',
                  en: 'Optional. If left empty, automatically generated from business name and hero headline.',
                },
              },
            },
            {
              name: 'seoDescription',
              type: 'textarea',
              label: {
                es: 'Descripción SEO (Meta Description)',
                en: 'SEO Description (Meta Description)',
              },
              admin: {
                description: {
                  es: 'Recomendado entre 120 y 160 caracteres. Si se deja vacío, usa el lema (Tagline) del negocio.',
                  en: 'Recommended 120-160 characters. Falls back to the business tagline if empty.',
                },
              },
            },
            {
              name: 'seoKeywords',
              type: 'text',
              label: {
                es: 'Palabras clave (separadas por coma)',
                en: 'Keywords (comma-separated)',
              },
              admin: {
                description: {
                  es: 'Ejemplo: barbería, corte de cabello, perfilado de barba, reservas online',
                  en: 'Example: barbershop, haircut, beard trim, online booking',
                },
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'ogImage',
                  type: 'relationship',
                  relationTo: 'media',
                  label: {
                    es: 'Imagen para compartir en redes (Open Graph)',
                    en: 'Social share image (Open Graph)',
                  },
                  admin: {
                    width: '50%',
                    description: {
                      es: 'Ideal 1200x630px. Se muestra al compartir el enlace en WhatsApp, Instagram o Facebook.',
                      en: 'Ideal 1200x630px. Shown when sharing the link on WhatsApp, social media, etc.',
                    },
                  },
                },
                {
                  name: 'favicon',
                  type: 'relationship',
                  relationTo: 'media',
                  label: {
                    es: 'Favicon (Ícono de pestaña)',
                    en: 'Favicon (Browser tab icon)',
                  },
                  admin: {
                    width: '50%',
                    description: {
                      es: 'Opcional. Si no se sube, se usará el logotipo principal como ícono.',
                      en: 'Optional. Falls back to the main logo if not provided.',
                    },
                  },
                },
              ],
            },
          ],
        },

        // ==========================================
        // 6. Loyalty Program
        // ==========================================
        {
          label: {
            es: 'Programa de Fidelidad',
            en: 'Loyalty Program',
          },
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'loyaltyEnabled',
                  type: 'checkbox',
                  defaultValue: true,
                  label: {
                    es: 'Activar tarjeta de fidelidad digital',
                    en: 'Enable digital loyalty card',
                  },
                  admin: {
                    width: '50%',
                    description: {
                      es: 'Los clientes acumulan 1 sello cada vez que una cita se marca como Completada.',
                      en: 'Clients earn 1 stamp each time an appointment is marked Completed.',
                    },
                  },
                },
                {
                  name: 'loyaltyStampsGoal',
                  type: 'number',
                  defaultValue: 5,
                  min: 2,
                  max: 20,
                  label: {
                    es: 'Sellos necesarios para la recompensa',
                    en: 'Stamps required for reward',
                  },
                  admin: {
                    width: '50%',
                    description: {
                      es: 'Número de citas completadas para desbloquear el beneficio (ej. 5 o 6).',
                      en: 'Number of completed visits to unlock the reward (e.g. 5 or 6).',
                    },
                  },
                },
              ],
            },
            {
              name: 'loyaltyRewardTitle',
              type: 'text',
              defaultValue: 'Corte de cortesía gratis',
              label: {
                es: 'Título de la recompensa',
                en: 'Reward title',
              },
              admin: {
                description: {
                  es: 'Ejemplo: "Corte de cortesía gratis" o "50% de descuento en tu próximo corte".',
                  en: 'Example: "Free haircut" or "50% off your next service".',
                },
              },
            },
            {
              name: 'loyaltyRewardDescription',
              type: 'textarea',
              defaultValue:
                'Al completar tus visitas en el sillón, disfruta tu próximo servicio principal sin costo.',
              label: {
                es: 'Descripción / Condiciones de la recompensa',
                en: 'Reward description / terms',
              },
            },
          ],
        },
      ],
    },
  ],
}
