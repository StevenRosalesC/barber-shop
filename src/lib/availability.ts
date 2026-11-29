export const DEFAULT_BUSINESS_TIMEZONE = 'America/Guayaquil'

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

  if (workEndMinutes <= workStartMinutes) {
    return []
  }

  // 4. Normalize UTC appointments into minute ranges [start, end] in the business timezone
  const busyRanges: Array<{ start: number; end: number }> = existingAppointments
    .map((app) => {
      const startD = typeof app.startTime === 'string' ? new Date(app.startTime) : app.startTime
      const endD = typeof app.endTime === 'string' ? new Date(app.endTime) : app.endTime

      const startParts = getZonedTimeParts(startD, timeZone)
      const endParts = getZonedTimeParts(endD, timeZone)

      const startMinutes = startParts.hour * 60 + startParts.minute
      const endMinutes = endParts.hour * 60 + endParts.minute

      return {
        start: startMinutes,
        end: endMinutes,
      }
    })
    .sort((a, b) => a.start - b.start)

  // 5. Determine slot step interval (defaults to 15 minutes)
  const step = slotInterval || 15
  const availableSlots: string[] = []

  // 6. Evaluate each candidate slot
  for (let current = workStartMinutes; current + serviceDuration <= workEndMinutes; current += step) {
    const slotStart = current
    const slotEnd = current + serviceDuration

    // Check overlap with existing appointments: slotStart < busy.end && slotEnd > busy.start
    const hasConflict = busyRanges.some((busy) => {
      return slotStart < busy.end && slotEnd > busy.start
    })

    if (!hasConflict) {
      availableSlots.push(minutesToTimeString(slotStart))
    }
  }

  return availableSlots
}
