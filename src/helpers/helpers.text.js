import { lang, displayCurrency } from "./helpers.main"

export const pad = (str) => str.toString().padStart(2, '0')
export const toSentenceCase = str => str.charAt(0).toUpperCase() + str.toLowerCase().slice(1)

export const currency = val => (val ? val : 0).toLocaleString(lang, { style: 'currency', currency: displayCurrency })

export const whatsappLink = phone => phone.trim()   ? `https://wa.me/${phone.replace(/\D/g, '')}` : ''
export const mapsLink   = address => address.trim() ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address.trim())}` : ''

export const timeFormated = (str) => {
  if(!str || typeof str !== 'string') return '00:00'

  const regex = /^(\d{2}):(\d{2})(?::(\d{2}))?$/
  const match = str.match(regex)
  if (!match) return '00:00'

  const limits = [ 24, 60, 60 ]
  const time   = [ match[1], match[2], match[3] || '00' ]

  const valid = time
    .map(t => parseInt(t, 10))
    .every((t, i) => 0 <= t && t < limits[i])

  return valid ? time.join(':') : '00:00'
}

export const formatList = (arr, summarize = true) => {
  const formatter = new Intl.ListFormat(lang, { type: 'conjunction', style: 'long' })
  const len = arr.length
  if(len < 3 || !summarize) return formatter.format(arr)

  return formatter.format([arr[0], `${len - 1} outros`])
}