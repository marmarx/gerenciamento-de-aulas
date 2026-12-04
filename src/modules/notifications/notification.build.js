import { hashUUID, notifyAt, parseDate } from './notification.helper'

const buildNotification = (payload) => {
  const uuid = payload?.id || null
  if(!uuid) return

  const id = hashUUID(uuid)
  const title = payload.title
  const body = payload.body
  const largeBody = payload.largeBody
  const summaryText = payload.summary

  const date = payload?.date ?? null  // YYYY-MM-DD (ISO date)
  const time = payload?.time ?? null  // hh:mm (ISO time)

  const timestamp = payload?.timestamp ?? parseDate(date, time)
  const at = payload?.notifyAt ?? notifyAt(timestamp)
  if (!at) return null

  const schedule = { at, allowWhileIdle: true }
  const actionType = payload?.action || ''
  const extra = { ...payload.extra, timestamp }
  
  const triggered = false
  const smallIcon = 'notification_icon'

  const notification = { id, uuid, title, body, largeBody, summaryText, schedule, actionType, extra, smallIcon, triggered } // sound: null
  return notification
}

export const buildNotifications = (items) => {
  const notifications = []
  const arr = Array.isArray(items) ? items : [ items ]

  arr.map(item => {
    const notification = buildNotification(item)
    if(notification) notifications.push(notification)
  })

  return notifications
}