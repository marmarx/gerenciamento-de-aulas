import { LocalNotifications } from '@capacitor/local-notifications'
import { checkPermission } from './notification.permission'

const MAX_SCHEDULED_LIMIT = 50  // number of pending notifications per app is limited -> iOS is 64 and Android is 500

// Schedule multiple notifications
// export const scheduleNotifications = async (notifications) => {
//   if (!notifications.length) return

//   const check = await checkPermission()  // silent check - no need to bother the user every time the function is called
//   if (!check) return

//   try { await LocalNotifications.schedule({ notifications }) }
//   catch (err) { console.error('[Notification] Failed to schedule notification:', err) }
// }

export const syncScheduledNotifications = async (pending) => {
  const hasPermission = await checkPermission()
  if (!hasPermission) return

  // Sort ascending by trigger time
  const upcoming = [ ...pending ]
    .sort((a, b) => new Date(a.schedule.at) - new Date(b.schedule.at))

  // Top 50 soonest notifications
  const batchToSchedule = upcoming.slice(0, MAX_SCHEDULED_LIMIT)

  // Clear existing OS queue to prevent ghost duplicates
  const nativePending = await LocalNotifications.getPending()
  if (nativePending.notifications.length > 0) {
    await LocalNotifications.cancel({
      notifications: nativePending.notifications.map(n => ({ id: n.id }))
    })
  }

  // Register the batch with native OS
  if (batchToSchedule.length > 0) {
    await LocalNotifications.schedule({ notifications: batchToSchedule })
  }
}