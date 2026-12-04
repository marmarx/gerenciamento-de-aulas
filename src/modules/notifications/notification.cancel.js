import { LocalNotifications } from '@capacitor/local-notifications'
import { hashUUID } from './notification.helper'

// Lists all pending notifications, returns { notifications: [] }
export const listPendingNotifications  = async () => {
  try { return await LocalNotifications.getPending() }
  catch (err) { console.error('[Notification.Cancel] Failed to list pending notifications:', err) }
}

// Cancel single notification by related id
export const cancelNotificationByUuid = async (uuid) => {
  const id = hashUUID(uuid)
  try { await LocalNotifications.cancel({ notifications: [{ id }] }) }
  catch (err) { console.error('[Notification.Cancel] Failed to cancel notification:', { id, err }) }
}

// Cancel all pending notifications
export const cancelPendingNotifications = async () => {
  const pending = await listPendingNotifications()  //  
  if (!pending?.notifications?.length) return

  const toBeCanceled = pending.notifications.map(n => ({ id: n.id }))

  try { await LocalNotifications.cancel({ notifications: toBeCanceled }) }
  catch (err) { console.error('[Notification.Cancel] Failed to cancel notifications:', err) }
}


// Remove all delivered notifications
export const removeDeliveredNotifications = async () => {
  try { await LocalNotifications.removeAllDeliveredNotifications() }
  catch (err) { console.error('[Notification.Cancel] Failed to remove delivered notifications:', err) }
}

// Remove all notifications
export const removeAllNotifications = async () => {
  await cancelPendingNotifications()
  await removeDeliveredNotifications()
}