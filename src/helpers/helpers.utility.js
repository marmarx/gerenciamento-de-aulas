// UUID function
export const uuidv4 = () => "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16))

export const hasContent = (val) => {
  if (val === null || val === undefined)
    return false

  if (typeof val === 'string' || Array.isArray(val))
    return val.length > 0

  if (val instanceof Map || val instanceof Set)
    return val.size > 0

  if (typeof val === 'object')
    return Object.keys(val).length > 0

  return Boolean(val) // numbers, booleans, etc.
}

export const isLegacyDate = (value) => {
  return (
    Object.prototype.toString.call(value) === '[object Date]' &&
    !Number.isNaN(value.getTime())
  )
}

// Fallback values
export const isNumeric = v => 
  v !== '' &&
  v !== null &&
  v !== undefined &&
  (typeof v === 'number' || (typeof v === 'string' && v.trim() !== '' && !isNaN(v)))

export const fallbackNumber = (event, student, config, key) => {
  const fromEvent = event[key]
  if (isNumeric(fromEvent)) return Number(fromEvent)

  const fromStudent = student?.[key]
  if (isNumeric(fromStudent)) return Number(fromStudent)

  return Number(config[key])
}

export const fallbackBool = (event, student, config, key) => {
  const fromEvent = event[key]
  if (typeof fromEvent === 'boolean') return fromEvent

  const fromStudent = student?.[key]
  if (typeof fromStudent === 'boolean') return fromStudent

  return Boolean(config[key])
}

export const debounce = (fn, delay = 300) => {
  let timeout
  let running = false

  return (...args) => {
    clearTimeout(timeout)

    timeout = setTimeout(async () => {
      if (running) return
      running = true

      try { await fn(...args) }
      finally { running = false }
    }, delay)
  }
}

export const toNum = (n) => isNaN(n) ? 0 : Math.abs(Number(n))

export const splitObject = (obj) => {
  const positive = {}
  const negative = {}

  for (const [key, value] of Object.entries(obj)) {
    if (value >= 0) positive[key] = toNum(value)
    if (value <= 0) negative[key] = toNum(value)
  }

  return { positive, negative }
}