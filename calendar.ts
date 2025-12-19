export enum Months {
  January = 0,
  February,
  March,
  April,
  May,
  June,
  July,
  August,
  September,
  October,
  November,
  December
}

export enum Days {
  Sunday,
  Monday,
  Tuesday,
  Wednesday,
  Thursday,
  Friday,
  Saturday
}

export class MonthFactory {
  public readonly year: number;
  public readonly month: Months
  private _firstOfMonth: Date;
  public readonly numWeeks: number = 6;
  public readonly numDays: number = 7;

  constructor(month: Months, year: number) {
    this.month = month
    this.year = year;
    this._firstOfMonth = this.getFirstOfCurrentMonth()
  }

  private getFirstOfCurrentMonth(): Date {
    return new Date(Date.UTC(this.year, this.month, 1, 0, 0, 0, 0));
  }

  private getWeekDayNegativeOffset(day: Days): number {
    const _day = day === Days.Sunday ? 7 : day;
    return _day - 1;
  }

  private copyDate(date: Date, day: number = 1): Date {
    const newDateInstance = new Date(date)
    newDateInstance.setUTCDate(day)
    return newDateInstance
  }

  // private createCalendar(): Date[] {
  //   const totalDays = this.numWeeks * this.numDays
  //   let currDayOffsetIndex = 0;
  //
  //   const date = this._firstOfMonth
  //   currDayOffsetIndex = this.getWeekDayNegativeOffset(date.getUTCDay())
  //
  //   const calendar = new Array(totalDays).fill(null)
  //   const calSliceFromToday = calendar.slice(currDayOffsetIndex)
  //   let i = 0
  //   do {
  //     calendar[currDayOffsetIndex + i] = this.copyDate(date, i + 1)
  //     i++
  //   } while (i < calSliceFromToday.length)
  //
  //   const currSliceNegative = calendar.slice(0, currDayOffsetIndex)
  //   if (!currSliceNegative.length) return calendar;
  //
  //   let j = 0
  //   do {
  //     const prevDate = this.copyDate(date, j * -1)
  //     const prevDateIndex = currDayOffsetIndex - j
  //     calendar[prevDateIndex - 1] = prevDate
  //     j++
  //   } while (j < currSliceNegative.length)
  //
  //   return calendar;
  // }

  private createCalendar(): Date[] {
    const totalCells = this.numWeeks * this.numDays

    const firstOfMonth = this._firstOfMonth
    const startOffset = this.getWeekDayNegativeOffset(
      firstOfMonth.getUTCDay()
    )

    return Array.from({ length: totalCells }, (_, index) => {
      // Day number relative to the first of the month
      // index === startOffset → day 1
      const dayOffset = index - startOffset + 1

      return this.copyDate(firstOfMonth, dayOffset)
    })
  }


  public calendarMatrix(): Date[][] {
    const dates = this.createCalendar();
    const matrix: Date[][] = [];
    const chunkSize = this.numDays;
    for (let i = 0; i < dates.length; i += chunkSize) {
      const chunk = dates.slice(i, i + chunkSize);
      matrix.push(chunk)
    }
    return matrix;
  }
}

export class CalendarFactory {
  private static _MONTHS_YEAR: number = 12;
  public static CreateFullYear(year: number): Date[][][] {
    return new Array(CalendarFactory._MONTHS_YEAR).fill(null).map((_, index) => {
      const month = new MonthFactory(index, year)
      return month.calendarMatrix();
    })
  }
}

