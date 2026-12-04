import { lang } from "./helpers.main"
import { temporal } from "./helpers.temporal"
import { pad } from "./helpers.text"

export const timeISO = (t) => {
  if (!t) return temporal.timeISO()
  if (typeof t === 'number') return temporal.timeISO(t)
  if (t instanceof Date) return temporal.timeISO(t)
  return t
}

// 09:30 -> "9h30" or "9h"
export const horaBR = (hhmm) => {
  if (!hhmm) return ''
  const [h, m, _] = hhmm.split(':').map(pad)
  return `${h}h${m > 0 ? m : ''}`
}

export const addTime = (hours, minutes, date) => temporal.add(date, { hours, minutes })


// 1515 minutes -> '1 day, 1 hours, and 15 minutes' or '1d 1h 15min'
const formatSeconds = (t, style = 'long', s = false) => {
  const seconds = parseInt(t)
  const showSeconds  = s ? (t < 60 ? true : false) : false
  const min = showSeconds ? 'seconds' : 'minutes'
  
  const dur = temporal.duration({ seconds }, 'days', min)

  const formater = new Intl.DurationFormat(lang, { style })
  return formater.format(dur)
}

export const formatDuration = (t) => formatSeconds(t)
export const formatDur      = (t) => formatSeconds(t, 'narrow', true)
export const formatDurr     = (t) => formatSeconds(t, 'narrow')