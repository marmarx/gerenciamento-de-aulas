const NOTIFY_MINUTES_BEFORE = 30
const SCHEDULE_DAYS_AHEAD = 7
const DEFAULT_NOTIFICATION_TIME = '09:30'

// UUID
export const uuidv4 = () => "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16))

// UUID -> to numeric hash (for notification ID - numeric and unique)
export const hashUUID = (uuid) => {
  const str = String(uuid)
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash)
}

// YYYY-MM-DD and hh:mm -> new Date()
export const parseDate = (d, t = DEFAULT_NOTIFICATION_TIME) => {
  if(!d) return null
  
  const [y, m, day] = d.split('-').map(Number)
  const [h, min] = t.split(':').map(Number)
  return new Date(y, m - 1, day, h, min)
}

// is the notification timespan valid (within today and up to SCHEDULE_DAYS_AHEAD)
const checkTimespan = (notifyAt) => {
  const now = new Date().getTime()
  const diff = notifyAt - now
  const timespan = SCHEDULE_DAYS_AHEAD * 24 * 60 * 60 * 1000  // days to milliseconds

  return diff > 0 && diff <= timespan
}

// determine notification trigger date and time
export const notifyAt = (timestamp) => {
  if(!timestamp) return

  const notifyAt = timestamp - NOTIFY_MINUTES_BEFORE * 60 * 1000 // minutes to milliseconds

  const valid = checkTimespan(notifyAt)
  return valid ? new Date(notifyAt) : null
}
