import { buildNotifications } from './notification.build'
import { checkPermission } from './notification.permission'
import { syncScheduledNotifications } from './notification.schedule'
import { listPendingNotifications, cancelNotificationByUuid, removeAllNotifications } from './notification.cancel'
import { clearDB, notifCRUD, joinedCRUD, scheduledNotifications } from './notification.db'
import { unregisterNotificationActions, removeActionListeners } from './notification.actions'

// Create: Save to IndexedDB and sync native queue
export const createNotification = async (payload) => {
  try {
    const newNotifList = buildNotifications(payload)
    if (!newNotifList.length) return

    await notifCRUD.bulkSave(newNotifList)
    await matchState() // Recalculate top 50 and update native OS
  } catch(e) { 
    console.error('[Notification.Main] Failed to create notification:', e) 
  }
}

// Remove: Delete from IndexedDB, cancel native item, and resync native queue
export const removeNotification = (uuid) => joinedCRUD('notifications', async (crud) => {
  const existing = await crud.read(uuid)
  if (!existing) return
  
  await crud.delete(uuid)
  await cancelNotificationByUuid(uuid)
  await matchState() // Refill the newly freed spot in the top 50
})

// Update: Replace in IndexedDB and resync native queue
export const updateNotification = (uuid, payload) => joinedCRUD('notifications', async (crud) => {
  const existing = await crud.read(uuid)
  if (existing) await cancelNotificationByUuid(uuid)

  const newNotifList = buildNotifications(payload)
  if (!newNotifList.length) return

  await crud.save(newNotifList)
  await matchState() // Re-evaluate queue order and top 50 batch
})

const matchNotifications = async () => {
  try {
    const scheduled = await scheduledNotifications()
    const now = Date.now()
    const updated = []
    const pending = []

    for (const notif of scheduled) {
      if (notif.extra.timestamp < now) {
        updated.push({ ...notif, triggered: true })
      } else {
        pending.push(notif)
      }
    }

    if (updated.length) await notifCRUD.bulkSave(updated)
    if (pending.length) await syncScheduledNotifications(pending)
  } catch(e) { 
    console.error('[Notification.Main] Failed to match state:', e) 
  }
}

const shutDownNotifications = async () => {
  try {
    await removeActionListeners()
    await unregisterNotificationActions()
    await removeAllNotifications()
    await clearDB()
  } catch(err) { 
    console.error('[Notification.Main] Failed to shutdown notifications:', err) 
  }
}

export const matchState = async () => {
  const check = await checkPermission()
  if (check) await matchNotifications()
  else await shutDownNotifications()
}