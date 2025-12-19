import { describe, it, expect } from 'vitest'
import { MonthFactory, CalendarFactory } from './calendar'
import { Months, Days } from './calendar' // adjust path as needed

describe('MonthFactory', () => {
  it('should create a 6x7 calendar matrix', () => {
    const factory = new MonthFactory(Months.January, 2024)
    const matrix = factory.calendarMatrix()

    expect(matrix.length).toBe(6)
    matrix.forEach(week => {
      expect(week.length).toBe(7)
    })
  })

  it('should start calendar on the correct weekday', () => {
    // January 1, 2024 is a Monday
    const factory = new MonthFactory(Months.January, 2024)
    const matrix = factory.calendarMatrix()

    const firstCell = matrix[0][0]
    expect(firstCell.getUTCDay()).toBe(Days.Monday)
  })

  it('should include previous month dates at the start when month does not start on Monday', () => {
    // March 2024 starts on Friday
    const factory = new MonthFactory(Months.March, 2024)
    const matrix = factory.calendarMatrix()

    const firstCell = matrix[0][0]

    expect(firstCell.getUTCMonth()).toBe(Months.February)
  })


  it('should include next month dates at the end', () => {
    const factory = new MonthFactory(Months.January, 2024)
    const matrix = factory.calendarMatrix()

    const lastWeek = matrix[matrix.length - 1]
    const lastCell = lastWeek[lastWeek.length - 1]

    expect(lastCell.getUTCMonth()).toBe(Months.February)
  })

  it('should correctly populate all days of the month', () => {
    const factory = new MonthFactory(Months.February, 2024) // leap year
    const matrix = factory.calendarMatrix()

    const allDates = matrix.flat()
    const februaryDates = allDates.filter(
      d => d.getUTCMonth() === Months.February
    )

    expect(februaryDates.length).toBe(29)
  })

  it('should keep all dates in UTC', () => {
    const factory = new MonthFactory(Months.July, 2024)
    const matrix = factory.calendarMatrix()

    matrix.flat().forEach(date => {
      expect(date.getUTCHours()).toBe(0)
      expect(date.getUTCMinutes()).toBe(0)
      expect(date.getUTCSeconds()).toBe(0)
    })
  })

  it('should produce sequential dates across weeks', () => {
    const factory = new MonthFactory(Months.May, 2024)
    const dates = factory.calendarMatrix().flat()

    for (let i = 1; i < dates.length; i++) {
      const prev = dates[i - 1]
      const curr = dates[i]

      const diff =
        (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24)

      expect(diff).toBe(1)
    }
  })
})

describe('CalendarFactory', () => {
  it('should create a full year with 12 months', () => {
    const year = 2024
    const calendar = CalendarFactory.CreateFullYear(year)

    expect(calendar.length).toBe(12)
  })

  it('should create a 6x7 calendar matrix for each month', () => {
    const calendar = CalendarFactory.CreateFullYear(2024)

    calendar.forEach(month => {
      expect(month.length).toBe(6)
      month.forEach(week => {
        expect(week.length).toBe(7)
      })
    })
  })

  it('should generate months in correct order (January → December)', () => {
    const calendar = CalendarFactory.CreateFullYear(2024)

    calendar.forEach((monthMatrix, index) => {
      const firstDateInMonth = monthMatrix
        .flat()
        .find(d => d.getUTCMonth() === index)

      expect(firstDateInMonth).toBeDefined()
      expect(firstDateInMonth!.getUTCMonth()).toBe(index)
    })
  })

  it('should ensure all dates belong to the requested year or adjacent months only', () => {
    const year = 2024
    const calendar = CalendarFactory.CreateFullYear(year)

    calendar.flat(2).forEach(date => {
      const y = date.getUTCFullYear()
      expect([year - 1, year, year + 1]).toContain(y)
    })
  })

  it('should have continuous real dates across month boundaries', () => {
    const year = 2024
    const calendar = CalendarFactory.CreateFullYear(year)

    const realDates = calendar
      .flat(2)
      // keep only dates from the target year
      .filter(d => d.getUTCFullYear() === year)
      // deduplicate by time
      .reduce<Date[]>((acc, date) => {
        if (!acc.some(d => d.getTime() === date.getTime())) {
          acc.push(date)
        }
        return acc
      }, [])
      // IMPORTANT: sort chronologically
      .sort((a, b) => a.getTime() - b.getTime())

    for (let i = 1; i < realDates.length; i++) {
      const prev = realDates[i - 1]
      const curr = realDates[i]

      const diff =
        (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24)

      expect(diff).toBe(1)
    }

    // Leap-year sanity check
    expect(realDates.length).toBe(366)
  })



  it('should correctly include February 29 in leap years', () => {
    const calendar = CalendarFactory.CreateFullYear(2024)

    const february = calendar[Months.February]
    const febDates = february
      .flat()
      .filter(d => d.getUTCMonth() === Months.February)

    const hasFeb29 = febDates.some(d => d.getUTCDate() === 29)

    expect(hasFeb29).toBe(true)
    expect(febDates.length).toBe(29)
  })

  it('should not include February 29 in non-leap years', () => {
    const calendar = CalendarFactory.CreateFullYear(2023)

    const february = calendar[Months.February]
    const febDates = february
      .flat()
      .filter(d => d.getUTCMonth() === Months.February)

    const hasFeb29 = febDates.some(d => d.getUTCDate() === 29)

    expect(hasFeb29).toBe(false)
    expect(febDates.length).toBe(28)
  })
})

