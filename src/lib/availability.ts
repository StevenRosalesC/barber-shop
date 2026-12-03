export const DEFAULT_BUSINESS_TIMEZONE = 'America/Guayaquil'
export const DEFAULT_MIN_LEAD_TIME_MINUTES = 120 // 2 hours minimum advance notice

/**
 * Reads the minimum booking advance notice (in minutes) from environment variables.
 * Supports BOOKING_MIN_LEAD_TIME_MINUTES (e.g. 120) or BOOKING_MIN_LEAD_TIME_HOURS (e.g. 2),
 * falling back to 120 minutes (2 hours) if unset or invalid.
 */
export function getBookingMinLeadTimeMinutes(): number {
  const rawMinutes =
    process.env.BOOKING_MIN_LEAD_TIME_MINUTES ??
    process.env.NEXT_PUBLIC_BOOKING_MIN_LEAD_TIME_MINUTES

  if (rawMinutes !== undefined && rawMinutes.trim() !== '') {
    const parsed = Number(rawMinutes)
    if (Number.isFinite(parsed) && parsed >= 0) {
      return Math.floor(parsed)
    }
    return DEFAULT_MIN_LEAD_TIME_MINUTES
  }

  const rawHours =
    process.env.BOOKING_MIN_LEAD_TIME_HOURS ??
    process.env.NEXT_PUBLIC_BOOKING_MIN_LEAD_TIME_HOURS

  if (rawHours !== undefined && rawHours.trim() !== '') {
    const parsed = Number(rawHours)
    if (Number.isFinite(parsed) && parsed >= 0) {
      return Math.floor(parsed * 60)
    }
  }

  return DEFAULT_MIN_LEAD_TIME_MINUTES
}

/**
 * Formats a lead time in minutes into a concise Spanish human-readable string (e.g. "2 horas").
 */
export function formatLeadTimeLabel(minutes: number): string {
  const safeMinutes = Math.max(0, Math.floor(minutes))
  if (safeMinutes === 0) return 'sin anticipación mínima'

  const hours = Math.floor(safeMinutes / 60)
  const mins = safeMinutes % 60

  if (hours > 0 && mins === 0) {
    return hours === 1 ? '1 hora' : `${hours} horas`
  }
  if (hours > 0 && mins > 0) {
    return `${hours === 1 ? '1 hora' : `${hours} horas`} y ${mins} min`
  }
  return `${mins} minutos`
}

export type DayOfWeek = 'sunday' | 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday'

export interface WorkingHourRule {
  day: DayOfWeek | string
  enabled?: boolean | null
  start?: string | null // "HH:MM" format, e.g. "09:00"
  end?: string | null   // "HH:MM" format, e.g. "19:00"
}

export interface ExistingAppointment {
  startTime: string | Date // ISO string (UTC) or Date
  endTime: string | Date   // ISO string (UTC) or Date
}

export interface CalculateAvailableSlotsParams {
  date: string // "YYYY-MM-DD" format in business timezone
  serviceDuration: number // Duration in minutes (e.g. 30, 45, 60)
  timeZone?: string // Target business timezone, e.g. "America/Guayaquil" (default: "UTC")
  workingHours?: WorkingHourRule[] | null
  daysOffDates?: string[] // List of dates ("YYYY-MM-DD") where barber is on leave
  existingAppointments?: ExistingAppointment[]
  slotInterval?: number // Interval in minutes between starting slots (defaults to 15)
  now?: Date // Reference instant for filtering past slots (defaults to current time)
  minLeadTimeMinutes?: number // Minimum notice before slot start (defaults to 120 minutes / 2 hours)
}

/**
 * Converts a "HH:MM" string to minutes elapsed since midnight (00:00).
 */
export function timeStringToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

/**
 * Converts minutes elapsed since midnight to a "HH:MM" string.
 */
export function minutesToTimeString(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`
}

/**
 * Extracts the hours and minutes of an instant in a given IANA timezone.
 */
export function getZonedTimeParts(date: Date, timeZone: string): { hour: number; minute: number } {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: 'numeric',
    minute: 'numeric',
    hour12: false,
  })

  const parts = formatter.formatToParts(date)
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 0)
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? 0)

  return { hour: hour === 24 ? 0 : hour, minute }
}

/**
 * Converts a "YYYY-MM-DD" date and "HH:MM" time in a given IANA timezone into a UTC Date object.
 */
export function zonedTimeToUtc(dateStr: string, timeStr: string, timeZone: string = 'UTC'): Date {
  const [year, month, day] = dateStr.split('-').map(Number)
  const [hour, minute] = timeStr.split(':').map(Number)

  const utcGuess = new Date(Date.UTC(year, month - 1, day, hour, minute, 0, 0))

  if (timeZone === 'UTC') {
    return utcGuess
  }

  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hour12: false,
  })

  const parts = formatter.formatToParts(utcGuess)
  const getPart = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0)

  const zonedYear = getPart('year')
  const zonedMonth = getPart('month')
  const zonedDay = getPart('day')
  let zonedHour = getPart('hour')
  if (zonedHour === 24) zonedHour = 0
  const zonedMinute = getPart('minute')

  const zonedTimeAsUtc = Date.UTC(zonedYear, zonedMonth - 1, zonedDay, zonedHour, zonedMinute, 0, 0)
  const offset = zonedTimeAsUtc - utcGuess.getTime()

  return new Date(utcGuess.getTime() - offset)
}

/**
 * Returns the lowercase day of the week for a given "YYYY-MM-DD" date string.
 */
export function getDayOfWeekFromDateString(dateStr: string): DayOfWeek {
  const [year, month, day] = dateStr.split('-').map(Number)
  const d = new Date(Date.UTC(year, month - 1, day))
  const days: DayOfWeek[] = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
  return days[d.getUTCDay()]
}

/**
 * Pure and deterministic calculation of available booking slots in the business timezone.
 * Automatically filters out slots in the past (or within minLeadTimeMinutes of `now`)
 * and compares exact UTC timestamps against existing appointments to prevent cross-day leaks.
 *
 * @returns Array of available start times in "HH:MM" format, e.g. ["09:00", "09:45", "10:30"]
 */
export function calculateAvailableSlots({
  date,
  serviceDuration,
  timeZone = 'UTC',
  workingHours = [],
  daysOffDates = [],
  existingAppointments = [],
  slotInterval,
  now = new Date(),
  minLeadTimeMinutes = getBookingMinLeadTimeMinutes(),
}: CalculateAvailableSlotsParams): string[] {
  // 1. If date matches a scheduled day off or vacation, return no slots
  if (daysOffDates.includes(date)) {
    return []
  }

  // 2. Determine day of the week for target date
  const dayOfWeek = getDayOfWeekFromDateString(date)

  // 3. Find barber schedule rule for this specific weekday
  const scheduleForDay = workingHours?.find((wh) => wh.day === dayOfWeek)

  // If barber does not work or shift is disabled, return no slots
  if (!scheduleForDay || !scheduleForDay.enabled || !scheduleForDay.start || !scheduleForDay.end) {
    return []
  }

  const workStartMinutes = timeStringToMinutes(scheduleForDay.start)
  const workEndMinutes = timeStringToMinutes(scheduleForDay.end)

  if (workEndMinutes <= workStartMinutes || serviceDuration <= 0) {
    return []
  }

  // 4. Normalize existing appointments into exact UTC millisecond intervals
  const busyIntervals: Array<{ startMs: number; endMs: number }> = existingAppointments
    .map((app) => {
      const startMs = (typeof app.startTime === 'string' ? new Date(app.startTime) : app.startTime).getTime()
      const endMs = (typeof app.endTime === 'string' ? new Date(app.endTime) : app.endTime).getTime()
      return { startMs, endMs }
    })
    .filter((b) => Number.isFinite(b.startMs) && Number.isFinite(b.endMs) && b.endMs > b.startMs)

  // 5. Earliest allowed booking start timestamp (now + lead time)
  const safeLeadMinutes = Math.max(0, minLeadTimeMinutes)
  const earliestAllowedMs = now.getTime() + safeLeadMinutes * 60 * 1000

  // Short-circuit if the entire working day has already ended
  const workEndUtcMs = zonedTimeToUtc(date, minutesToTimeString(workEndMinutes), timeZone).getTime()
  if (workEndUtcMs <= earliestAllowedMs) {
    return []
  }

  // 6. Evaluate each candidate slot
  const step = slotInterval || 15
  const durationMs = serviceDuration * 60 * 1000
  const availableSlots: string[] = []

  for (let current = workStartMinutes; current + serviceDuration <= workEndMinutes; current += step) {
    const slotTimeStr = minutesToTimeString(current)
    const slotStartMs = zonedTimeToUtc(date, slotTimeStr, timeZone).getTime()
    const slotEndMs = slotStartMs + durationMs

    // Skip slots in the past or inside the minimum lead-time window
    if (slotStartMs < earliestAllowedMs) {
      continue
    }

    // Check overlap with existing appointments using exact UTC intervals
    const hasConflict = busyIntervals.some((busy) => {
      return slotStartMs < busy.endMs && slotEndMs > busy.startMs
    })

    if (!hasConflict) {
      availableSlots.push(slotTimeStr)
    }
  }

  return availableSlots
}
