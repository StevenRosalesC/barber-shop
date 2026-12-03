import { describe, it, expect, afterEach } from 'vitest'
import {
  calculateAvailableSlots,
  formatLeadTimeLabel,
  getBookingMinLeadTimeMinutes,
  timeStringToMinutes,
  minutesToTimeString,
  getDayOfWeekFromDateString,
  zonedTimeToUtc,
  WorkingHourRule,
} from './availability'

const BEFORE_TEST_DATES = new Date('2026-11-15T00:00:00.000Z')

describe('availability calculations', () => {
  it('converts time string to minutes and back', () => {
    expect(timeStringToMinutes('09:00')).toBe(540)
    expect(timeStringToMinutes('19:30')).toBe(1170)
    expect(minutesToTimeString(540)).toBe('09:00')
    expect(minutesToTimeString(1170)).toBe('19:30')
  })

  it('identifies correct day of week from YYYY-MM-DD', () => {
    // 2026-11-16 is Monday
    expect(getDayOfWeekFromDateString('2026-11-16')).toBe('monday')
    // 2026-11-22 is Sunday
    expect(getDayOfWeekFromDateString('2026-11-22')).toBe('sunday')
  })

  const standardWorkingHours: WorkingHourRule[] = [
    { day: 'monday', enabled: true, start: '09:00', end: '12:00' }, // 3 hours: 09:00 - 12:00
    { day: 'tuesday', enabled: false, start: '09:00', end: '19:00' },
  ]

  it('returns empty array if day is in daysOff', () => {
    const slots = calculateAvailableSlots({
      date: '2026-11-16', // Monday
      serviceDuration: 30,
      workingHours: standardWorkingHours,
      daysOffDates: ['2026-11-16'],
      now: BEFORE_TEST_DATES,
    })
    expect(slots).toEqual([])
  })

  it('returns empty array if barber does not work that day', () => {
    const slots = calculateAvailableSlots({
      date: '2026-11-17', // Tuesday (enabled: false)
      serviceDuration: 30,
      workingHours: standardWorkingHours,
      daysOffDates: [],
      now: BEFORE_TEST_DATES,
    })
    expect(slots).toEqual([])
  })

  it('calculates free slots without appointments', () => {
    // From 09:00 to 12:00 with 45 min duration and 45 min interval
    const slots = calculateAvailableSlots({
      date: '2026-11-16',
      serviceDuration: 45,
      workingHours: standardWorkingHours,
      daysOffDates: [],
      slotInterval: 45,
      now: BEFORE_TEST_DATES,
    })

    expect(slots).toEqual(['09:00', '09:45', '10:30', '11:15'])
  })

  it('filters out slots that overlap with existing appointments', () => {
    // Existing appointment from 10:00 to 11:00
    const existingAppointments = [
      {
        startTime: '2026-11-16T10:00:00.000Z',
        endTime: '2026-11-16T11:00:00.000Z',
      },
    ]

    const slots = calculateAvailableSlots({
      date: '2026-11-16',
      serviceDuration: 30,
      workingHours: standardWorkingHours, // 09:00 to 12:00
      daysOffDates: [],
      existingAppointments,
      slotInterval: 30,
      now: BEFORE_TEST_DATES,
    })

    expect(slots).toEqual(['09:00', '09:30', '11:00', '11:30'])
  })

  it('correctly converts zoned local time to UTC timestamp', () => {
    // Guayaquil is UTC-5
    const gq = zonedTimeToUtc('2026-12-01', '10:15', 'America/Guayaquil')
    expect(gq.toISOString()).toBe('2026-12-01T15:15:00.000Z')

    // In UTC, remains unchanged
    const utc = zonedTimeToUtc('2026-12-01', '10:15', 'UTC')
    expect(utc.toISOString()).toBe('2026-12-01T10:15:00.000Z')
  })

  it('filters appointments correctly when using America/Guayaquil timezone', () => {
    // Appointment at 10:15 Guayaquil time (15:15 UTC)
    const existingAppointments = [
      {
        startTime: '2026-12-01T15:15:00.000Z',
        endTime: '2026-12-01T15:45:00.000Z',
      },
    ]

    const slots = calculateAvailableSlots({
      date: '2026-12-01', // Tuesday
      serviceDuration: 30,
      timeZone: 'America/Guayaquil',
      workingHours: [
        { day: 'tuesday', enabled: true, start: '10:00', end: '11:00' },
      ],
      daysOffDates: [],
      existingAppointments,
      slotInterval: 15,
      now: BEFORE_TEST_DATES,
    })

    expect(slots).toEqual([])
  })

  it('returns empty array for today when the shop is already closed', () => {
    // 22:26 in America/Guayaquil (2026-12-02T03:26:00Z), shop closed at 19:00
    const nowAfterClose = zonedTimeToUtc('2026-12-01', '22:26', 'America/Guayaquil')

    const slots = calculateAvailableSlots({
      date: '2026-12-01', // Tuesday
      serviceDuration: 30,
      timeZone: 'America/Guayaquil',
      workingHours: [
        { day: 'tuesday', enabled: true, start: '09:00', end: '19:00' },
      ],
      now: nowAfterClose,
    })

    expect(slots).toEqual([])
  })

  it('returns empty array for any past date', () => {
    const now = zonedTimeToUtc('2026-12-02', '10:00', 'America/Guayaquil')

    const slots = calculateAvailableSlots({
      date: '2026-12-01',
      serviceDuration: 30,
      timeZone: 'America/Guayaquil',
      workingHours: [
        { day: 'tuesday', enabled: true, start: '09:00', end: '19:00' },
      ],
      now,
    })

    expect(slots).toEqual([])
  })

  it('filters out past slots and default 2-hour lead-time window during the current day', () => {
    // 10:10 in America/Guayaquil with default 2h (120 min) lead time -> earliest slot is 12:10 -> first 15m slot is 12:15
    const nowMidDay = zonedTimeToUtc('2026-12-01', '10:10', 'America/Guayaquil')

    const slots = calculateAvailableSlots({
      date: '2026-12-01',
      serviceDuration: 30,
      timeZone: 'America/Guayaquil',
      workingHours: [
        { day: 'tuesday', enabled: true, start: '09:00', end: '13:15' },
      ],
      slotInterval: 15,
      now: nowMidDay,
    })

    expect(slots).toEqual(['12:15', '12:30', '12:45'])
  })

  it('returns empty array when less than 2 hours remain before closing', () => {
    // 17:30 in America/Guayaquil, shop closes at 19:00 -> 17:30 + 2h = 19:30 > 19:00
    const nowLateAfternoon = zonedTimeToUtc('2026-12-01', '17:30', 'America/Guayaquil')

    const slots = calculateAvailableSlots({
      date: '2026-12-01',
      serviceDuration: 30,
      timeZone: 'America/Guayaquil',
      workingHours: [
        { day: 'tuesday', enabled: true, start: '09:00', end: '19:00' },
      ],
      now: nowLateAfternoon,
    })

    expect(slots).toEqual([])
  })

  it('ignores appointments from adjacent days that appear in the query buffer', () => {
    // Appointment at 10:00 on Dec 1 (15:00 UTC) must NOT block 10:00 on Dec 2
    const existingAppointments = [
      {
        startTime: '2026-12-01T15:00:00.000Z',
        endTime: '2026-12-01T15:30:00.000Z',
      },
    ]

    const slots = calculateAvailableSlots({
      date: '2026-12-02', // Wednesday
      serviceDuration: 30,
      timeZone: 'America/Guayaquil',
      workingHours: [
        { day: 'wednesday', enabled: true, start: '10:00', end: '11:00' },
      ],
      existingAppointments,
      slotInterval: 30,
      now: BEFORE_TEST_DATES,
    })

    expect(slots).toEqual(['10:00', '10:30'])
  })

  describe('BOOKING_MIN_LEAD_TIME_MINUTES env configuration', () => {
    const originalLead = process.env.BOOKING_MIN_LEAD_TIME_MINUTES
    const originalPublicLead = process.env.NEXT_PUBLIC_BOOKING_MIN_LEAD_TIME_MINUTES
    const originalHours = process.env.BOOKING_MIN_LEAD_TIME_HOURS
    const originalPublicHours = process.env.NEXT_PUBLIC_BOOKING_MIN_LEAD_TIME_HOURS

    afterEach(() => {
      if (originalLead === undefined) delete process.env.BOOKING_MIN_LEAD_TIME_MINUTES
      else process.env.BOOKING_MIN_LEAD_TIME_MINUTES = originalLead
      if (originalPublicLead === undefined) delete process.env.NEXT_PUBLIC_BOOKING_MIN_LEAD_TIME_MINUTES
      else process.env.NEXT_PUBLIC_BOOKING_MIN_LEAD_TIME_MINUTES = originalPublicLead
      if (originalHours === undefined) delete process.env.BOOKING_MIN_LEAD_TIME_HOURS
      else process.env.BOOKING_MIN_LEAD_TIME_HOURS = originalHours
      if (originalPublicHours === undefined) delete process.env.NEXT_PUBLIC_BOOKING_MIN_LEAD_TIME_HOURS
      else process.env.NEXT_PUBLIC_BOOKING_MIN_LEAD_TIME_HOURS = originalPublicHours
    })

    it('reads minutes or hours env vars and falls back to 120 when unset or invalid', () => {
      delete process.env.BOOKING_MIN_LEAD_TIME_MINUTES
      delete process.env.NEXT_PUBLIC_BOOKING_MIN_LEAD_TIME_MINUTES
      delete process.env.BOOKING_MIN_LEAD_TIME_HOURS
      delete process.env.NEXT_PUBLIC_BOOKING_MIN_LEAD_TIME_HOURS
      expect(getBookingMinLeadTimeMinutes()).toBe(120)

      process.env.BOOKING_MIN_LEAD_TIME_HOURS = '3'
      expect(getBookingMinLeadTimeMinutes()).toBe(180)

      process.env.BOOKING_MIN_LEAD_TIME_MINUTES = '60'
      expect(getBookingMinLeadTimeMinutes()).toBe(60)

      process.env.BOOKING_MIN_LEAD_TIME_MINUTES = '0'
      expect(getBookingMinLeadTimeMinutes()).toBe(0)

      process.env.BOOKING_MIN_LEAD_TIME_MINUTES = '-10'
      expect(getBookingMinLeadTimeMinutes()).toBe(120)

      process.env.BOOKING_MIN_LEAD_TIME_MINUTES = 'invalid'
      expect(getBookingMinLeadTimeMinutes()).toBe(120)
    })

    it('formats lead time labels cleanly in Spanish', () => {
      expect(formatLeadTimeLabel(120)).toBe('2 horas')
      expect(formatLeadTimeLabel(60)).toBe('1 hora')
      expect(formatLeadTimeLabel(90)).toBe('1 hora y 30 min')
      expect(formatLeadTimeLabel(30)).toBe('30 minutos')
    })
  })
})
