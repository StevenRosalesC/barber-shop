import { describe, it, expect } from 'vitest'
import {
  calculateAvailableSlots,
  timeStringToMinutes,
  minutesToTimeString,
  getDayOfWeekFromDateString,
  zonedTimeToUtc,
  WorkingHourRule,
} from './availability'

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
    })
    expect(slots).toEqual([])
  })

  it('returns empty array if barber does not work that day', () => {
    const slots = calculateAvailableSlots({
      date: '2026-11-17', // Tuesday (enabled: false)
      serviceDuration: 30,
      workingHours: standardWorkingHours,
      daysOffDates: [],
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
    })

    // 09:00 - 09:45
    // 09:45 - 10:30
    // 10:30 - 11:15
    // 11:15 - 12:00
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
    })

    // Possible 30m slots during 09:00 - 12:00:
    // 09:00 (09:00-09:30) -> Free
    // 09:30 (09:30-10:00) -> Free
    // 10:00 (10:00-10:30) -> Busy
    // 10:30 (10:30-11:00) -> Busy
    // 11:00 (11:00-11:30) -> Free
    // 11:30 (11:30-12:00) -> Free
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
    })

    // 10:00 (10:00-10:30) overlaps with 10:15-10:45!
    // 10:15 (10:15-10:45) overlaps with 10:15-10:45!
    // 10:30 (10:30-11:00) overlaps with 10:15-10:45!
    // Therefore no 30m slots fit into 10:00-11:00 without overlapping 10:15-10:45
    expect(slots).toEqual([])
  })
})
