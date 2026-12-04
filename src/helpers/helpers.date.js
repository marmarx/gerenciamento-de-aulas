import { lang } from "./helpers.main"
import { temporal } from "./helpers.temporal"

export const parseDate = (d, t, tz) => temporal.ms(d, t, tz)

export const isValidDate = (date) => {
  try {
    const ms = temporal.ms(date)
    temporal.plainDate(ms)
    return true
  }
  catch (error) { return false }
}

export const inRange = (ev, start, end) => temporal.inRange(start, end, ev.epoch, ev.timezone)
export const filterRange = (arr, start, end) => arr.filter(ev => inRange(ev, start, end))

export const dateISO = d => temporal.dateISO(d)

// add days to a specific date or current date
export const addDays = (days, date = temporal.dateISO()) => temporal.add(date, { days })

/* DATE LABELS */
const compareLabel = (d, compare) => {
  const ms = temporal.ms(d)
  const targetYear = temporal.year(ms)
  
  const compareYear = typeof compare === 'number' 
    ? temporal.year(compare) 
    : temporal.year(temporal.ms(compare))

  const sameYear = targetYear === compareYear

  return [ms, sameYear, targetYear]
}

// ms or YYYY-MM-DD -> "26 de ago" OR "26 de ago de 2024"
export const dateLabel = (d, compare = temporal.now()) => {
  const [ms, sameYear, _] = compareLabel(d, compare)

  const options = {
    day: '2-digit',
    month: 'short',
    ...(sameYear ? {} : { year: 'numeric' })
  }

  return temporal.localeDateTime(ms, options).replace('.', '')
}

// ms or 2025-10-25 -> '25/10' or '25/10/2024'
export const shortDateLabel = (d, compare = temporal.now(), showYear = false) => {
  const [ms, sameYear, _] = compareLabel(d, compare)

  const options = {
    day: '2-digit',
    month: '2-digit',
    ...((showYear || !sameYear) ? { year: 'numeric' } : {})
  }
  
  return temporal.localeDateTime(ms, options).replace('.', '')
}

// ms or 2025-10-25 -> November
export const monthLabel = (d, compare = temporal.now(), showYear = false) => {
  const [ms, sameYear, _] = compareLabel(d, compare)
  
  const options = {
    month: 'long',
    ...((showYear || !sameYear) ? { year: 'numeric' } : {})
  }
  
  return temporal.localeDateTime(ms, options).replace('.', '')
}

export const calcAge = (dob) => {
  const formatter = new Intl.DurationFormat(lang, { style: 'long' })
  const dur = temporal.elapsed(dob, temporal.now(), 'years', 'days')
  return formatter.format(dur)
}