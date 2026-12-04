import { weekstart } from "./helpers.main"
import { temporal } from "./helpers.temporal"
import { addDays } from './helpers.date'
import { toSentenceCase } from './helpers.text'

export const shortWeekday = (d, size = 'short') => {
  const ms = temporal.ms(d)
  const dateName = temporal.localeDateTime(ms, { weekday: size })
  return toSentenceCase(dateName).replace('.', '').replace('-feira', '')
}

export const longWeekday = d => shortWeekday(d, 'long')

const weekdayFromIndex = (size) => {
  const weekdays = []
  for (let i = 1; i < 8; i++) {
    const date = `2026-08-${21 + i + weekstart}`  // 2026-08-21 is a Friday
    const label = shortWeekday(date, size)
    const value = temporal.plainDateFrom(date).dayOfWeek
    weekdays.push({ value, label })
  }
  return weekdays
}

export const shortWeekdays = weekdayFromIndex('short')
export const longWeekdays =  weekdayFromIndex('long')

console.log(longWeekdays)

export const findWeekday = (d, long = true) => {
  const arr = long ? longWeekdays : shortWeekdays
  return arr.find(wd => wd.value === Number(d))
}

// Returns "Hoje", "Amanhã", "Ontem", or the abbreviated weekday ("Seg", "Ter", etc)
export const weekLabel = (d, r = true) => {
  const ms = temporal.ms(d)
  const targetISO = temporal.dateISO(ms)

  const today = temporal.dateISO()
  const tomorrow  = addDays(1, today)
  const yesterday = addDays(-1, today)

  if(r) {
    if (targetISO === today) return 'Hoje'
    if (targetISO === tomorrow) return 'Amanhã'
    if (targetISO === yesterday) return 'Ontem'
  }

  return shortWeekday(targetISO)
}

// 1- Monday, 7- Sunday
export const weekDay = (ms) => temporal.plainDate(ms).dayOfWeek