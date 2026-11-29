import type { GlobalConfig } from 'payload'

export const LandingPage: GlobalConfig = {
  slug: 'landing-page',
  label: {
    es: 'Página de Inicio (Landing)',
    en: 'Landing Page',
  },
  access: {
    read: () => true,
    update: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        // ==========================================
        // 1. Hero Section (Strict viewport hygiene)
        // ==========================================
        {
          name: 'hero',
          label: {
            es: 'Hero & Cabecera',
            en: 'Hero Section',
          },
          fields: [
            {
              name: 'eyebrow',
              type: 'text',
              label: {
                es: 'Texto superior / Eyebrow (Opcional)',
                en: 'Eyebrow label (Optional)',
              },
              admin: {
                description: {
                  es: 'Máximo 3-4 palabras para no sobrecargar el hero (ej. "CORTES & RITUAL DE BARBA")',
                  en: 'Keep short (max 3-4 words, e.g. "HAIRCUTS & BEARD RITUAL")',
                },
              },
            },
            {
              name: 'title',
              type: 'text',
              required: true,
              label: {
                es: 'Título principal (H1)',
                en: 'Main headline (H1)',
              },
              admin: {
                description: {
                  es: 'Máximo 2 líneas en desktop. Conciso y con gancho.',
                  en: 'Max 2 lines on desktop. Punchy and high-impact.',
                },
              },
            },
            {
              name: 'subtitle',
              type: 'textarea',
              label: {
                es: 'Subtítulo / Propuesta de valor',
                en: 'Subtitle / Value proposition',
              },
              admin: {
                description: {
                  es: 'Máximo 20 palabras para garantizar que el CTA sea visible sin hacer scroll.',
                  en: 'Max 20 words to ensure primary CTA remains visible above the fold.',
                },
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'primaryCtaLabel',
                  type: 'text',
                  defaultValue: 'Reservar Cita',
                  required: true,
                  label: {
                    es: 'Texto del botón principal',
                    en: 'Primary CTA button label',
                  },
                  admin: {
                    width: '50%',
                  },
                },
                {
                  name: 'primaryCtaUrl',
                  type: 'text',
                  defaultValue: '#booking',
                  required: true,
                  label: {
                    es: 'Enlace / Acción del botón principal',
                    en: 'Primary CTA link / action',
                  },
                  admin: {
                    width: '50%',
                  },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'secondaryCtaEnabled',
                  type: 'checkbox',
                  defaultValue: true,
                  label: {
                    es: 'Habilitar botón secundario',
                    en: 'Enable secondary button',
                  },
                  admin: {
                    width: '33%',
                  },
                },
                {
                  name: 'secondaryCtaLabel',
                  type: 'text',
                  defaultValue: 'Ver Servicios',
                  label: {
                    es: 'Texto botón secundario',
                    en: 'Secondary button label',
                  },
                  admin: {
                    width: '33%',
                  },
                },
                {
                  name: 'secondaryCtaUrl',
                  type: 'text',
                  defaultValue: '#services',
                  label: {
                    es: 'Enlace botón secundario',
                    en: 'Secondary button link',
                  },
                  admin: {
                    width: '34%',
                  },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'backgroundImage',
                  type: 'relationship',
                  relationTo: 'media',
                  label: {
                    es: 'Imagen de portada (Desktop)',
                    en: 'Hero background image (Desktop)',
                  },
                  admin: {
                    width: '33%',
                  },
                },
                {
                  name: 'mobileImage',
                  type: 'relationship',
                  relationTo: 'media',
                  label: {
                    es: 'Imagen para móvil (Opcional)',
                    en: 'Mobile hero image (Optional)',
                  },
                  admin: {
                    width: '33%',
                  },
                },
                {
                  name: 'emblemImage',
                  type: 'relationship',
                  relationTo: 'media',
                  label: {
                    es: 'Emblema retro central (Opcional)',
                    en: 'Retro central emblem (Optional)',
                  },
                  admin: {
                    width: '34%',
                    description: {
                      es: 'Sello o isotipo circular ubicado sobre el título principal',
                      en: 'Circular logo or seal displayed above the main headline',
                    },
                  },
                },
              ],
            },
          ],
        },

        // ==========================================
        // 2. Trust Strip (Directly below hero)
        // ==========================================
        {
          name: 'trustStrip',
          label: {
            es: 'Franja de Confianza',
            en: 'Trust Strip',
          },
          fields: [
            {
              name: 'enabled',
              type: 'checkbox',
              defaultValue: true,
              label: {
                es: 'Mostrar franja de confianza debajo del hero',
                en: 'Show trust strip below hero',
              },
            },
            {
              name: 'items',
              type: 'array',
              label: {
                es: 'Métricas / Indicadores',
                en: 'Metrics / Indicators',
              },
              minRows: 1,
              maxRows: 4,
              labels: {
                singular: { es: 'Métrica', en: 'Metric' },
                plural: { es: 'Métricas', en: 'Metrics' },
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'value',
                      type: 'text',
                      required: true,
                      label: {
                        es: 'Valor / Cifra (ej. 4.9★, +3k, 100%)',
                        en: 'Value / Stat (e.g. 4.9★, +3k, 100%)',
                      },
                      admin: { width: '40%' },
                    },
                    {
                      name: 'label',
                      type: 'text',
                      required: true,
                      label: {
                        es: 'Etiqueta (ej. Google Reviews)',
                        en: 'Label (e.g. Google Reviews)',
                      },
                      admin: { width: '60%' },
                    },
                  ],
                },
              ],
            },
          ],
        },

        // ==========================================
        // 3. Bento Experience Grid (Asymmetric rhythm)
        // ==========================================
        {
          name: 'bentoExperience',
          label: {
            es: 'Experiencia & Bento Grid',
            en: 'Experience Bento Grid',
          },
          fields: [
            {
              name: 'badge',
              type: 'text',
              defaultValue: 'NUESTRA EXPERIENCIA',
              label: {
                es: 'Badge de sección',
                en: 'Section badge',
              },
            },
            {
              name: 'title',
              type: 'text',
              required: true,
              defaultValue: 'El arte de cuidar cada detalle',
              label: {
                es: 'Título de la sección',
                en: 'Section headline',
              },
            },
            {
              name: 'subtitle',
              type: 'textarea',
              label: {
                es: 'Subtítulo / Breve descripción',
                en: 'Subtitle / Short description',
              },
            },
            {
              name: 'items',
              type: 'array',
              label: {
                es: 'Celdas del Bento Grid',
                en: 'Bento Grid Cells',
              },
              minRows: 2,
              maxRows: 6,
              labels: {
                singular: { es: 'Celda', en: 'Cell' },
                plural: { es: 'Celdas', en: 'Cells' },
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'title',
                      type: 'text',
                      required: true,
                      label: {
                        es: 'Título de la tarjeta',
                        en: 'Card title',
                      },
                      admin: { width: '50%' },
                    },
                    {
                      name: 'size',
                      type: 'select',
                      defaultValue: 'standard',
                      options: [
                        { label: { es: 'Estándar (1 columna)', en: 'Standard (1 col)' }, value: 'standard' },
                        { label: { es: 'Destacada / Ancha (2 columnas)', en: 'Spotlight / Wide (2 cols)' }, value: 'large' },
                      ],
                      label: {
                        es: 'Tamaño de celda Bento',
                        en: 'Bento cell size',
                      },
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  name: 'description',
                  type: 'textarea',
                  required: true,
                  label: {
                    es: 'Descripción (máx. 15-20 palabras)',
                    en: 'Description (max 15-20 words)',
                  },
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'tag',
                      type: 'text',
                      label: {
                        es: 'Etiqueta / Tag (ej. Ritual, Exclusivo)',
                        en: 'Badge / Tag (e.g. Ritual, Exclusive)',
                      },
                      admin: { width: '50%' },
                    },
                    {
                      name: 'image',
                      type: 'relationship',
                      relationTo: 'media',
                      label: {
                        es: 'Imagen de apoyo (Opcional)',
                        en: 'Supporting image (Optional)',
                      },
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'icon',
                      type: 'text',
                      defaultValue: 'ph:scissors',
                      label: {
                        es: 'Selector de Icono',
                        en: 'Icon Selector',
                      },
                      admin: {
                        width: '50%',
                        components: {
                          Field: '/components/admin/IconPickerField#IconPickerField',
                        },
                        description: {
                          es: 'Explora y selecciona visualmente el icono con el buscador.',
                          en: 'Explore and visually select the icon with the search bar.',
                        },
                      },
                    },
                    {
                      name: 'metric',
                      type: 'text',
                      label: {
                        es: 'Métrica o Cifra (Opcional)',
                        en: 'Metric or Stat (Optional)',
                      },
                      admin: {
                        placeholder: '00m, 100%, 15min...',
                        description: {
                          es: 'Dato cuantitativo destacado (ej. 00m, Pureza vegetal 100%)',
                          en: 'Highlighted stat (e.g. 00m, 100%)',
                        },
                        width: '50%',
                      },
                    },
                  ],
                },
                {
                  name: 'customIcon',
                  type: 'text',
                  label: {
                    es: 'ID de icono personalizado (Iconify)',
                    en: 'Custom icon ID (Iconify)',
                  },
                  admin: {
                    condition: (_, siblingData) => siblingData?.icon === 'custom',
                    placeholder: 'ej. ph:barbell o lucide:scissors',
                    description: {
                      es: 'Escribe cualquier identificador de https://icon-sets.iconify.design',
                      en: 'Type any identifier from https://icon-sets.iconify.design',
                    },
                  },
                },
              ],
            },
          ],
        },

        // ==========================================
        // 4. Featured Services Menu
        // ==========================================
        {
          name: 'featuredServices',
          label: {
            es: 'Servicios Destacados',
            en: 'Featured Services',
          },
          fields: [
            {
              name: 'badge',
              type: 'text',
              defaultValue: 'LA CARTA',
              label: {
                es: 'Badge de sección',
                en: 'Section badge',
              },
            },
            {
              name: 'title',
              type: 'text',
              defaultValue: 'Cortes y Servicios Principales',
              required: true,
              label: {
                es: 'Título de la sección',
                en: 'Section headline',
              },
            },
            {
              name: 'subtitle',
              type: 'textarea',
              label: {
                es: 'Subtítulo',
                en: 'Subtitle',
              },
            },
            {
              name: 'services',
              type: 'relationship',
              relationTo: 'services',
              hasMany: true,
              required: true,
              label: {
                es: 'Servicios a destacar en portada',
                en: 'Services to highlight on landing page',
              },
              admin: {
                description: {
                  es: 'Selecciona entre 3 y 6 servicios clave para mantener una carta limpia y enfocada.',
                  en: 'Select 3 to 6 key services to keep a clean, focused presentation.',
                },
              },
            },
            {
              name: 'viewAllCtaLabel',
              type: 'text',
              defaultValue: 'Ver todos los servicios',
              label: {
                es: 'Texto del enlace a catálogo completo',
                en: 'Full catalog button label',
              },
            },
          ],
        },

        // ==========================================
        // 5. Lookbook & Social Media Gallery
        // ==========================================
        {
          name: 'lookbook',
          label: {
            es: 'Lookbook / Galería',
            en: 'Lookbook Gallery',
          },
          fields: [
            {
              name: 'badge',
              type: 'text',
              defaultValue: 'ESTILOS RECIENTES',
              label: {
                es: 'Badge de sección',
                en: 'Section badge',
              },
            },
            {
              name: 'title',
              type: 'text',
              defaultValue: 'Cortes que definen personalidad',
              required: true,
              label: {
                es: 'Título de la sección',
                en: 'Section title',
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'instagramHandle',
                  type: 'text',
                  label: {
                    es: 'Handle de Instagram (ej. @barbershop)',
                    en: 'Instagram handle (e.g. @barbershop)',
                  },
                  admin: { width: '50%' },
                },
                {
                  name: 'instagramUrl',
                  type: 'text',
                  label: {
                    es: 'Enlace al perfil de Instagram',
                    en: 'Instagram profile URL',
                  },
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'items',
              type: 'array',
              label: {
                es: 'Fotografías del Lookbook',
                en: 'Lookbook Photographs',
              },
              minRows: 3,
              labels: {
                singular: { es: 'Foto de estilo', en: 'Style photo' },
                plural: { es: 'Fotos de estilo', en: 'Style photos' },
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'image',
                      type: 'relationship',
                      relationTo: 'media',
                      label: {
                        es: 'Fotografía (Opcional)',
                        en: 'Photo (Optional)',
                      },
                      admin: { width: '40%' },
                    },
                    {
                      name: 'styleTag',
                      type: 'text',
                      label: {
                        es: 'Estilo (ej. Mid Fade, Clásico, Barba)',
                        en: 'Style tag (e.g. Mid Fade, Classic, Beard)',
                      },
                      admin: { width: '30%' },
                    },
                    {
                      name: 'barber',
                      type: 'relationship',
                      relationTo: 'barbers',
                      label: {
                        es: 'Barbero autor (Opcional)',
                        en: 'Barber creator (Optional)',
                      },
                      admin: { width: '30%' },
                    },
                  ],
                },
              ],
            },
          ],
        },

        // ==========================================
        // 6. Testimonials & Social Proof
        // ==========================================
        {
          name: 'testimonials',
          label: {
            es: 'Reseñas & Testimonios',
            en: 'Testimonials',
          },
          fields: [
            {
              name: 'badge',
              type: 'text',
              defaultValue: 'TESTIMONIOS',
              label: {
                es: 'Badge de sección',
                en: 'Section badge',
              },
            },
            {
              name: 'title',
              type: 'text',
              defaultValue: 'Lo que dicen quienes ya nos visitaron',
              required: true,
              label: {
                es: 'Título de la sección',
                en: 'Section headline',
              },
            },
            {
              name: 'googleReviewUrl',
              type: 'text',
              label: {
                es: 'Enlace para ver todas las reseñas en Google',
                en: 'Google Maps review link',
              },
            },
            {
              name: 'items',
              type: 'array',
              label: {
                es: 'Reseñas destacadas',
                en: 'Featured reviews',
              },
              minRows: 2,
              labels: {
                singular: { es: 'Reseña', en: 'Review' },
                plural: { es: 'Reseñas', en: 'Reviews' },
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'author',
                      type: 'text',
                      required: true,
                      label: {
                        es: 'Nombre del cliente',
                        en: 'Client name',
                      },
                      admin: { width: '40%' },
                    },
                    {
                      name: 'rating',
                      type: 'number',
                      defaultValue: 5,
                      min: 1,
                      max: 5,
                      required: true,
                      label: {
                        es: 'Estrellas (1-5)',
                        en: 'Stars (1-5)',
                      },
                      admin: { width: '20%' },
                    },
                    {
                      name: 'serviceDone',
                      type: 'text',
                      label: {
                        es: 'Servicio realizado (ej. Corte Fade)',
                        en: 'Service done (e.g. Fade Cut)',
                      },
                      admin: { width: '40%' },
                    },
                  ],
                },
                {
                  name: 'review',
                  type: 'textarea',
                  required: true,
                  label: {
                    es: 'Comentario / Reseña',
                    en: 'Review comment',
                  },
                },
              ],
            },
          ],
        },

        // ==========================================
        // 7. Frequently Asked Questions (FAQ)
        // ==========================================
        {
          name: 'faq',
          label: {
            es: 'Preguntas Frecuentes',
            en: 'FAQ',
          },
          fields: [
            {
              name: 'badge',
              type: 'text',
              defaultValue: 'PREGUNTAS FRECUENTES',
              label: {
                es: 'Badge de sección',
                en: 'Section badge',
              },
            },
            {
              name: 'title',
              type: 'text',
              defaultValue: 'Resolvemos tus dudas antes de agendar',
              required: true,
              label: {
                es: 'Título de la sección',
                en: 'Section headline',
              },
            },
            {
              name: 'items',
              type: 'array',
              label: {
                es: 'Preguntas y respuestas',
                en: 'Questions and answers',
              },
              minRows: 2,
              labels: {
                singular: { es: 'Pregunta', en: 'Question' },
                plural: { es: 'Preguntas', en: 'Questions' },
              },
              fields: [
                {
                  name: 'question',
                  type: 'text',
                  required: true,
                  label: {
                    es: 'Pregunta',
                    en: 'Question',
                  },
                },
                {
                  name: 'answer',
                  type: 'textarea',
                  required: true,
                  label: {
                    es: 'Respuesta',
                    en: 'Answer',
                  },
                },
              ],
            },
          ],
        },
        // ==========================================
        // 8. Business & Contact Info (Working hours, Location, Social media)
        // ==========================================
        {
          name: 'businessInfo',
          label: {
            es: 'Información del Local & Contacto',
            en: 'Business & Contact Info',
          },
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'logo',
                  type: 'relationship',
                  relationTo: 'media',
                  label: {
                    es: 'Logotipo principal del establecimiento',
                    en: 'Main business logo',
                  },
                  admin: {
                    width: '35%',
                    description: {
                      es: 'Imagen del logo para la cabecera (Navbar) y el pie de página (Footer)',
                      en: 'Logo image displayed in Navbar and Footer',
                    },
                  },
                },
                {
                  name: 'brandName',
                  type: 'text',
                  defaultValue: 'Barbershop',
                  label: {
                    es: 'Nombre del establecimiento',
                    en: 'Business name',
                  },
                  admin: { width: '35%' },
                },
                {
                  name: 'showBrandNameInNav',
                  type: 'checkbox',
                  defaultValue: true,
                  label: {
                    es: 'Mostrar nombre en navegación',
                    en: 'Show brand name in navigation',
                  },
                  admin: {
                    width: '30%',
                    description: {
                      es: 'Desmarca esta opción si tu logo ya incluye el nombre de la barbería',
                      en: 'Uncheck if your logo already contains the shop name',
                    },
                  },
                },
              ],
            },
            {
              name: 'tagline',
              type: 'text',
              defaultValue: 'Santuario de corte y afeitado tradicional. Precisión arquitectónica y cosmética artesanal para el caballero contemporáneo.',
              label: {
                es: 'Lema / Descripción corta',
                en: 'Tagline / Short description',
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'address',
                  type: 'text',
                  defaultValue: 'Av. Libertador 4820, Suite 3B',
                  label: {
                    es: 'Dirección física',
                    en: 'Physical address',
                  },
                  admin: { width: '50%' },
                },
                {
                  name: 'googleMapsUrl',
                  type: 'text',
                  defaultValue: 'https://maps.google.com',
                  label: {
                    es: 'Enlace a Google Maps',
                    en: 'Google Maps URL',
                  },
                  admin: { width: '50%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'phone',
                  type: 'text',
                  defaultValue: '+54 (11) 4892-9100',
                  label: {
                    es: 'Teléfono',
                    en: 'Phone number',
                  },
                  admin: { width: '33%' },
                },
                {
                  name: 'whatsapp',
                  type: 'text',
                  defaultValue: '+54 9 11 4892-9100',
                  label: {
                    es: 'WhatsApp',
                    en: 'WhatsApp number',
                  },
                  admin: { width: '33%' },
                },
                {
                  name: 'email',
                  type: 'email',
                  defaultValue: 'concierge@atelierbarbershop.com',
                  label: {
                    es: 'Correo electrónico',
                    en: 'Email address',
                  },
                  admin: { width: '34%' },
                },
              ],
            },
            {
              name: 'schedules',
              type: 'array',
              label: {
                es: 'Horarios de atención',
                en: 'Opening hours',
              },
              labels: {
                singular: { es: 'Horario', en: 'Schedule' },
                plural: { es: 'Horarios', en: 'Schedules' },
              },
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
            {
              type: 'row',
              fields: [
                {
                  name: 'instagram',
                  type: 'text',
                  defaultValue: '@atelier.barbershop',
                  label: {
                    es: 'Cuenta de Instagram (Handle)',
                    en: 'Instagram handle',
                  },
                  admin: { width: '50%' },
                },
                {
                  name: 'instagramUrl',
                  type: 'text',
                  defaultValue: 'https://instagram.com',
                  label: {
                    es: 'URL de Instagram',
                    en: 'Instagram URL',
                  },
                  admin: { width: '50%' },
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
