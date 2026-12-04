// npm install @js-temporal/polyfill
// import '@js-temporal/polyfill'

import { lang, timezone } from './helpers.main'
import { timeFormated } from './helpers.text'
import { isLegacyDate, splitObject } from './helpers.utility'

// miliseconds - unix epoch: January 1st, 1970, 00:00:00 UTC
const now = () => Temporal.Now.instant().epochMilliseconds
const tz  = () => Temporal.Now.timeZoneId()

// dateTimeISO, dateISO and timeISO -> miliseconds
const ms = (d, t, z = timezone) => {
  if (!d) return now()
  if (typeof d === 'number') return d // d is epoch (timezone free)
  
  // dateTimeISO: 2026-10-02T14:30:00-04:00[America/New_York]
  if (d.includes('[')) return Temporal.ZonedDateTime.from(d).epochMilliseconds
  
  // d is JavaScript legacy date string (examples on the footer)
  if (isLegacyDate(d)) return d.getTime()

  // dateISO + (timeISO)
  const tm = timeFormated(t)
  return Temporal.ZonedDateTime.from(`${d}T${tm}[${z}]`).epochMilliseconds
}


// datetime object
const dateTime = (ms, z = timezone) => ms
  ? Temporal.Instant.fromEpochMilliseconds(ms).toZonedDateTimeISO(z)
  : Temporal.Now.zonedDateTimeISO(z)

const plainDateFrom = (date) => Temporal.PlainDate.from(date)
const plainTimeFrom = (date) => Temporal.PlainDateTime.from(date)


// miliseconds -> temporal plain date
const plainDateTime = (ms, z = timezone) => dateTime(ms, z).toPlainDateTime()
const plainDate     = (ms, z = timezone) => dateTime(ms, z).toPlainDate()
const plainTime     = (ms, z = timezone) => dateTime(ms, z).toPlainTime()


// temporal components getters
const year    = (ms, z = timezone) => dateTime(ms, z).year
const month   = (ms, z = timezone) => dateTime(ms, z).month
const day     = (ms, z = timezone) => dateTime(ms, z).day
const weekday = (ms, z = timezone) => dateTime(ms, z).dayOfWeek

const hour   = (ms, z = timezone) => dateTime(ms, z).hour
const minute = (ms, z = timezone) => dateTime(ms, z).minute
const second = (ms, z = timezone) => dateTime(ms, z).second


// locale string
const localeDateTime = (ms, opt = {}, l = lang, z = timezone) => plainDateTime(ms, z).toLocaleString(l, opt)

// formatting helpers leveraging native Temporal getters
const dateISO     = (ms, z = timezone) => plainDate(ms, z).toString() // YYYY-MM-DD
const timeISO     = (ms, z = timezone, p = 'minute') => plainTime(ms, z).toString({ smallestUnit: p }) // HH:MM or HH:MM:SS
const dateTimeISO = (ms, z = timezone, p = 'minute') => `${dateISO(ms, z)} ${timeISO(ms, z, p)}` // YYYY-MM-DD HH:MM or HH:MM:SS

// arithmetic
const add = (original, a = {}) => {
  if (Object.keys(a).length === 0) return original
  
  const isMs = typeof original === 'number'
  const m = isMs ? original : ms(original)

  const { positive, negative } = splitObject(a)
  const add = { milliseconds: 0, ...positive }
  const sub = { milliseconds: 0, ...negative }

  // returns milliseconds
  if (isMs) return dateTime(m).add(add).subtract(sub).epochMilliseconds

  // returns YYYY-MM-DD
  if (!add.hours && !add.minutes && !add.seconds)
    return plainDate(m).add(add).subtract(sub).toString().split('.')[0]
  
  // returns 09:02:33.000 -> 09:02:33
  if (!add.years && !add.months && !add.days)
    return plainTime(m).add(add).subtract(sub).toString().split('.')[0]

  // returns 2026-10-06T09:04:11
  return plainDateTime(m).add(add).subtract(sub).toString().split('.')[0]
}

// compare events
const compare = (dA, dB, zA = timezone, zB = timezone) => {
  const msA = ms(dA)
  const msB = ms(dB)

  const plainA = plainDateTime(msA, zA)
  const plainB = plainDateTime(msB, zB)

  // -1: before / 0: equal / 1: after
  return Temporal.PlainDateTime.compare(plainA, plainB)
}

const inRange = (s, e, d, z = timezone) => {
  const target = ms(d, null, z)  // d is epoch or string

  const ctz = tz()
  const start = ms(s, '00:00:00', ctz)
  const end   = ms(e, '23:59:59', ctz)

  return start <= target && target <= end
}

const duration = (t, max, min) => Temporal.Duration.from({ ...t }).round({ largestUnit: max, smallestUnit: min })

const convert  = (from, to) => {
  const duration = Temporal.Duration.from({ ...from })
  return duration.total({ unit: to })
}

const elapsed = (start, end, max, min = undefined, z = timezone) => {
  const s = plainDateTime(start, z)
  const e = plainDateTime(end  , z)

  return e.since(s, { largestUnit: max, smallestUnit: min })
}

const dateStartEnd = (d, z = timezone, plainTime) => {
  const date = typeof d === 'number' ? dateISO(d) : d
  const plainDate = plainDateFrom(date)

  const endOfDay = plainDate.toZonedDateTime({
    timeZone: z,
    plainTime
  })

  return endOfDay.epochMilliseconds
}

const dateStart = (d, z = timezone, time = '00:00:00.000') => dateStartEnd(d, z, time)
const dateEnd   = (d, z = timezone, time = '23:59:59.999') => dateStartEnd(d, z, time)

// from first to last month's day in obj = { month, year }
const monthStartEnd = (obj, z = timezone) => {
  const plain = Temporal.PlainDate.from({ ...obj, day: 1 }).toZonedDateTime({ timeZone: z, plainTime: '00:00:00' })
  const start = plain.epochMilliseconds
  const end   = plain.add({ months: 1 }).epochMilliseconds - 1
  return { start, end }
}


export const temporal = {
  now, ms, tz,
  day, month, year, weekday,
  hour, minute, second,

  plainDateTime, localeDateTime,
  plainDateFrom, plainTimeFrom, plainDate, plainTime,
  dateISO, timeISO, dateTimeISO,
  add, compare, inRange,
  duration, convert, elapsed,
  dateStart, dateEnd, monthStartEnd
}

/*
  -- Legacy JavaScript date strings examples ---

  Fri, 02 Oct 2026 14:30:00 GMT-04:00
  Fri, 02 Oct 2026 14:30:00.000 GMT-04:00

  02 Oct 2026 14:30:00 GMT-04:00
  02 Oct 2026 14:30:00.000 GMT-04:00

  2026-10-02 14:30:00 GMT-04:00
  2026-10-02 14:30:00 -04:00
  2026-10-02 14:30:00.000 GMT-04:00
  2026-10-02 14:30:00.000 -04:00

  2026-10-02T14:30:00-04:00
  2026-10-02 14:30:00 -04:00
  2026-10-02T14:30:00Z-04:00
  2026-10-02T14:30:00.000-04:00
  2026-10-02 14:30:00.000 -04:00
  2026-10-02T14:30:00.000Z-04:00
*/