'use client'

import React, { useState, useMemo } from 'react'
import { useField } from '@payloadcms/ui'
import {
  ScissorsIcon as Scissors,
  KnifeIcon as Knife,
  ArmchairIcon as Armchair,
  SparkleIcon as Sparkle,
  FlaskIcon as Flask,
  PlantIcon as Plant,
  FireIcon as Fire,
  DropIcon as Drop,
  ShowerIcon as Shower,
  CoffeeIcon as Coffee,
  BeerBottleIcon as BeerBottle,
  WineIcon as Wine,
  CookieIcon as Cookie,
  MusicNotesIcon as MusicNotes,
  ClockIcon as Clock,
  CalendarCheckIcon as CalendarCheck,
  HourglassIcon as Hourglass,
  LightningIcon as Lightning,
  CrownIcon as Crown,
  StarIcon as Star,
  TrophyIcon as Trophy,
  ShieldCheckIcon as ShieldCheck,
  CheckCircleIcon as CheckCircle,
  HeartIcon as Heart,
  MedalIcon as Medal,
  MagnifyingGlassIcon as MagnifyingGlass,
  XIcon as X,
  CheckIcon as Check,
  PencilSimpleIcon as PencilSimple,
} from '@phosphor-icons/react'

export interface IconItem {
  id: string
  name: string
  category: string
  keywords: string[]
  component: React.ComponentType<{ size?: number; className?: string; weight?: any }>
}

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

export const ICONS_CATALOG: IconItem[] = [
  // 1. Haircut & Shave
  {
    id: 'ph:scissors',
    name: 'Tijeras de precisión',
    category: 'Corte & Barba',
    keywords: ['tijeras', 'corte', 'barber', 'pelo', 'cabello', 'estilo', 'fade'],
    component: Scissors,
  },
  {
    id: 'tabler:razor',
    name: 'Navaja tradicional',
    category: 'Corte & Barba',
    keywords: ['navaja', 'afeitado', 'barba', 'rasurado', 'clasico', 'hoja', 'filo'],
    component: RazorIcon,
  },
  {
    id: 'ph:knife',
    name: 'Cuchilla de perfilado',
    category: 'Corte & Barba',
    keywords: ['cuchilla', 'perfilado', 'lineas', 'precision', 'navaja'],
    component: Knife,
  },
  {
    id: 'ph:armchair',
    name: 'Sillón de barbero',
    category: 'Corte & Barba',
    keywords: ['sillon', 'barberia', 'asiento', 'confort', 'lujo'],
    component: Armchair,
  },

  // 2. Rituals & Treatments
  {
    id: 'ph:sparkle',
    name: 'Vapor / Toalla térmica',
    category: 'Rituales & Cuidado',
    keywords: ['toalla', 'vapor', 'calor', 'ritual', 'termico', 'ozono', 'spa'],
    component: Sparkle,
  },
  {
    id: 'ph:flask',
    name: 'Alquimia & Botánica',
    category: 'Rituales & Cuidado',
    keywords: ['alquimia', 'frasco', 'extractos', 'botanica', 'apothecary', 'quimica', 'pocion'],
    component: Flask,
  },
  {
    id: 'ph:plant',
    name: 'Extractos naturales',
    category: 'Rituales & Cuidado',
    keywords: ['planta', 'natural', 'organico', 'hoja', 'sin sulfatos', 'vegano'],
    component: Plant,
  },
  {
    id: 'ph:fire',
    name: 'Cuidado térmico',
    category: 'Rituales & Cuidado',
    keywords: ['fuego', 'calor', 'termico', 'vapor', 'toalla'],
    component: Fire,
  },
  {
    id: 'ph:drop',
    name: 'Aceites esenciales',
    category: 'Rituales & Cuidado',
    keywords: ['gota', 'aceite', 'serum', 'barba', 'hidratacion', 'esencia'],
    component: Drop,
  },
  {
    id: 'ph:shower',
    name: 'Lavado capilar',
    category: 'Rituales & Cuidado',
    keywords: ['lavado', 'ducha', 'champu', 'agua', 'limpieza', 'cabeza'],
    component: Shower,
  },

  // 3. Hospitality & Bar
  {
    id: 'ph:coffee',
    name: 'Café de especialidad',
    category: 'Bar & Hospitalidad',
    keywords: ['cafe', 'espresso', 'cortesia', 'taza', 'grano', 'barista'],
    component: Coffee,
  },
  {
    id: 'ph:beer-bottle',
    name: 'Cerveza artesanal',
    category: 'Bar & Hospitalidad',
    keywords: ['cerveza', 'bebida', 'artesanal', 'brindis', 'fria', 'bar'],
    component: BeerBottle,
  },
  {
    id: 'ph:wine',
    name: 'Copa / Whisky / Vino',
    category: 'Bar & Hospitalidad',
    keywords: ['copa', 'vino', 'whisky', 'licor', 'trago', 'lujo'],
    component: Wine,
  },
  {
    id: 'ph:cookie',
    name: 'Snack de cortesía',
    category: 'Bar & Hospitalidad',
    keywords: ['galleta', 'snack', 'cortesia', 'dulce', 'aperitivo'],
    component: Cookie,
  },
  {
    id: 'ph:music-notes',
    name: 'Música & Ambiente',
    category: 'Bar & Hospitalidad',
    keywords: ['musica', 'audio', 'vinilo', 'ambiente', 'sonido', 'jazz', 'blues'],
    component: MusicNotes,
  },

  // 4. Punctuality & Appointments
  {
    id: 'ph:clock',
    name: 'Puntualidad absoluta',
    category: 'Puntualidad & Citas',
    keywords: ['reloj', 'tiempo', 'puntualidad', 'hora', 'minutos', 'disciplina'],
    component: Clock,
  },
  {
    id: 'ph:calendar-check',
    name: 'Cita agendada',
    category: 'Puntualidad & Citas',
    keywords: ['calendario', 'agenda', 'reserva', 'turno', 'confirmacion'],
    component: CalendarCheck,
  },
  {
    id: 'ph:hourglass',
    name: 'Cero esperas',
    category: 'Puntualidad & Citas',
    keywords: ['reloj de arena', 'espera', 'rapido', 'eficiente'],
    component: Hourglass,
  },
  {
    id: 'ph:lightning',
    name: 'Servicio ágil',
    category: 'Puntualidad & Citas',
    keywords: ['rayo', 'rapido', 'dinamico', 'express', 'velocidad'],
    component: Lightning,
  },

  // 5. Excellence & Distinction
  {
    id: 'ph:crown',
    name: 'Experiencia VIP',
    category: 'Distinción & Calidad',
    keywords: ['corona', 'vip', 'exclusivo', 'lujo', 'rey', 'superior'],
    component: Crown,
  },
  {
    id: 'ph:star',
    name: 'Excelencia 5 estrellas',
    category: 'Distinción & Calidad',
    keywords: ['estrella', 'calidad', 'excelencia', 'review', 'puntuacion'],
    component: Star,
  },
  {
    id: 'ph:trophy',
    name: 'Maestría premiada',
    category: 'Distinción & Calidad',
    keywords: ['trofeo', 'premio', 'ganador', 'maestro', 'reconocimiento'],
    component: Trophy,
  },
  {
    id: 'ph:medal',
    name: 'Barbero Senior Certificado',
    category: 'Distinción & Calidad',
    keywords: ['medalla', 'certificado', 'senior', 'experto', 'titulo'],
    component: Medal,
  },
  {
    id: 'ph:shield-check',
    name: 'Higiene & Esterilización',
    category: 'Distinción & Calidad',
    keywords: ['escudo', 'garantia', 'higiene', 'seguridad', 'esterilizado'],
    component: ShieldCheck,
  },
  {
    id: 'ph:check-circle',
    name: 'Garantía de satisfacción',
    category: 'Distinción & Calidad',
    keywords: ['check', 'garantia', 'aprobado', 'satisfaccion', 'correcto'],
    component: CheckCircle,
  },
  {
    id: 'ph:heart',
    name: 'Atención personalizada',
    category: 'Distinción & Calidad',
    keywords: ['corazon', 'cuidado', 'personalizado', 'trato', 'pasion'],
    component: Heart,
  },
]

const CATEGORIES = [
  'Todos',
  'Corte & Barba',
  'Rituales & Cuidado',
  'Bar & Hospitalidad',
  'Puntualidad & Citas',
  'Distinción & Calidad',
]

export function IconPickerField(props: any) {
  const path = props.path || props.field?.name || 'icon'
  const { value = '', setValue } = useField<string>({ path })

  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('Todos')
  const [isManualInput, setIsManualInput] = useState(false)

  // Find currently selected icon item
  const selectedIcon = useMemo(() => {
    if (!value) return null
    return ICONS_CATALOG.find((item) => item.id.toLowerCase() === value.toLowerCase()) || null
  }, [value])

  // Filtered icons based on search query and category
  const filteredIcons = useMemo(() => {
    return ICONS_CATALOG.filter((item) => {
      const matchesCategory =
        selectedCategory === 'Todos' || item.category === selectedCategory

      if (!matchesCategory) return false

      if (!search.trim()) return true

      const query = search.toLowerCase()
      const matchesName = item.name.toLowerCase().includes(query)
      const matchesId = item.id.toLowerCase().includes(query)
      const matchesKeywords = item.keywords.some((kw) => kw.includes(query))

      return matchesName || matchesId || matchesKeywords
    })
  }, [search, selectedCategory])

  const handleSelect = (iconId: string) => {
    setValue(iconId)
    setIsOpen(false)
  }

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation()
    setValue('')
  }

  const SelectedComponent = selectedIcon?.component

  return (
    <div style={{ marginBottom: '1.25rem', fontFamily: 'inherit' }}>
      {/* Field Label */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '0.5rem',
        }}
      >
        <label
          style={{
            fontSize: '0.85rem',
            fontWeight: 600,
            color: 'var(--theme-elevation-800, #333)',
          }}
        >
          {props.field?.label?.es || props.field?.label || 'Selector de Icono'}
        </label>
        <button
          type="button"
          onClick={() => setIsManualInput(!isManualInput)}
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--theme-elevation-600, #888)',
            fontSize: '0.75rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            textDecoration: 'underline',
          }}
        >
          <PencilSimple size={12} />
          {isManualInput ? 'Ver selector visual' : 'Escribir ID manual'}
        </button>
      </div>

      {isManualInput ? (
        <div>
          <input
            type="text"
            value={value || ''}
            onChange={(e) => setValue(e.target.value)}
            placeholder="ej. ph:scissors o tabler:razor"
            style={{
              width: '100%',
              padding: '0.6rem 0.8rem',
              borderRadius: '4px',
              border: '1px solid var(--theme-elevation-300, #ccc)',
              background: 'var(--theme-elevation-50, #fff)',
              color: 'inherit',
              fontSize: '0.9rem',
            }}
          />
          <span
            style={{
              fontSize: '0.75rem',
              color: 'var(--theme-elevation-500, #777)',
              marginTop: '4px',
              display: 'block',
            }}
          >
            Puedes ingresar cualquier identificador de Phosphor o Iconify.
          </span>
        </div>
      ) : (
        <div>
          {/* Main Selection Button */}
          <div
            onClick={() => setIsOpen(!isOpen)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.75rem 1rem',
              borderRadius: '6px',
              border: '1px solid var(--theme-elevation-300, #ddd)',
              background: 'var(--theme-elevation-100, #f9f9fb)',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '6px',
                  background: 'var(--theme-elevation-200, #ececf1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--theme-elevation-900, #b8860b)',
                }}
              >
                {SelectedComponent ? (
                  <SelectedComponent size={22} weight="bold" />
                ) : value ? (
                  <Sparkle size={20} />
                ) : (
                  <span style={{ fontSize: '0.75rem', opacity: 0.5 }}>—</span>
                )}
              </div>
              <div>
                <div style={{ fontSize: '0.9rem', fontWeight: 500 }}>
                  {selectedIcon ? selectedIcon.name : value ? value : 'Seleccionar un icono...'}
                </div>
                {value && (
                  <div
                    style={{
                      fontSize: '0.75rem',
                      color: 'var(--theme-elevation-500, #888)',
                    }}
                  >
                    ID: <code>{value}</code>
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {value && (
                <button
                  type="button"
                  onClick={handleClear}
                  title="Quitar icono"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--theme-elevation-500, #999)',
                    cursor: 'pointer',
                    padding: '4px',
                    borderRadius: '4px',
                  }}
                >
                  <X size={16} />
                </button>
              )}
              <span
                style={{
                  padding: '4px 8px',
                  borderRadius: '4px',
                  background: 'var(--theme-elevation-200, #eaeaea)',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                }}
              >
                {isOpen ? 'Cerrar catálogo' : 'Explorar'}
              </span>
            </div>
          </div>

          {/* Icon Picker Popover / Drawer Container */}
          {isOpen && (
            <div
              style={{
                marginTop: '0.5rem',
                padding: '1rem',
                borderRadius: '8px',
                border: '1px solid var(--theme-elevation-300, #ddd)',
                background: 'var(--theme-elevation-50, #fff)',
                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08)',
                zIndex: 50,
              }}
            >
              {/* Search Bar */}
              <div
                style={{
                  position: 'relative',
                  marginBottom: '0.75rem',
                }}
              >
                <MagnifyingGlass
                  size={16}
                  style={{
                    position: 'absolute',
                    left: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--theme-elevation-500, #999)',
                  }}
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar icono por nombre o palabra clave (ej. navaja, tijera, café)..."
                  style={{
                    width: '100%',
                    padding: '0.5rem 0.75rem 0.5rem 2rem',
                    borderRadius: '4px',
                    border: '1px solid var(--theme-elevation-300, #ccc)',
                    background: 'var(--theme-elevation-100, #f8f8f8)',
                    color: 'inherit',
                    fontSize: '0.85rem',
                    outline: 'none',
                  }}
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    style={{
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: 'var(--theme-elevation-500, #999)',
                    }}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Category Filter Pills */}
              <div
                style={{
                  display: 'flex',
                  gap: '0.35rem',
                  overflowX: 'auto',
                  paddingBottom: '0.5rem',
                  marginBottom: '0.75rem',
                  scrollbarWidth: 'none',
                }}
              >
                {CATEGORIES.map((cat) => {
                  const isCatSelected = selectedCategory === cat
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      style={{
                        padding: '3px 10px',
                        borderRadius: '12px',
                        fontSize: '0.75rem',
                        fontWeight: isCatSelected ? 600 : 400,
                        border: '1px solid',
                        borderColor: isCatSelected
                          ? 'var(--theme-elevation-900, #333)'
                          : 'var(--theme-elevation-300, #ccc)',
                        background: isCatSelected
                          ? 'var(--theme-elevation-900, #333)'
                          : 'transparent',
                        color: isCatSelected
                          ? 'var(--theme-elevation-0, #fff)'
                          : 'inherit',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {cat}
                    </button>
                  )
                })}
              </div>

              {/* Grid of Icons */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(78px, 1fr))',
                  gap: '0.5rem',
                  maxHeight: '260px',
                  overflowY: 'auto',
                  padding: '4px',
                }}
              >
                {filteredIcons.length > 0 ? (
                  filteredIcons.map((item) => {
                    const isSelected = value === item.id
                    const IconComp = item.component
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelect(item.id)}
                        title={item.name}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: '0.6rem 0.25rem',
                          borderRadius: '6px',
                          border: isSelected
                            ? '2px solid #b8860b'
                            : '1px solid var(--theme-elevation-200, #e0e0e0)',
                          background: isSelected
                            ? 'rgba(184, 134, 11, 0.12)'
                            : 'var(--theme-elevation-100, #fafafa)',
                          color: isSelected
                            ? '#b8860b'
                            : 'var(--theme-elevation-800, #333)',
                          cursor: 'pointer',
                          position: 'relative',
                          transition: 'transform 0.1s ease, border-color 0.15s ease',
                        }}
                      >
                        {isSelected && (
                          <div
                            style={{
                              position: 'absolute',
                              top: '3px',
                              right: '3px',
                              width: '12px',
                              height: '12px',
                              borderRadius: '50%',
                              background: '#b8860b',
                              color: '#fff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '8px',
                            }}
                          >
                            <Check size={8} weight="bold" />
                          </div>
                        )}
                        <IconComp size={24} weight={isSelected ? 'fill' : 'regular'} />
                        <span
                          style={{
                            fontSize: '0.65rem',
                            marginTop: '0.35rem',
                            textAlign: 'center',
                            width: '100%',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            padding: '0 2px',
                          }}
                        >
                          {item.name}
                        </span>
                      </button>
                    )
                  })
                ) : (
                  <div
                    style={{
                      gridColumn: '1 / -1',
                      padding: '1.5rem',
                      textAlign: 'center',
                      color: 'var(--theme-elevation-500, #888)',
                      fontSize: '0.85rem',
                    }}
                  >
                    No se encontraron iconos para &ldquo;{search}&rdquo;.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
