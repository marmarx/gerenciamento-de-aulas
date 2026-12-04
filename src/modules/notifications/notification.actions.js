import { Capacitor } from '@capacitor/core'
import { LocalNotifications } from '@capacitor/local-notifications'
import { matchState } from './notification.main'

// Dynamic registries
const actionTypesMap = new Map()
const actionHandlersMap = new Map()

// Register an action category (e.g., 'event_actions_full') and its button definitions
export const defineActionType = (typeId, actions = []) => actionTypesMap.set(typeId, actions)

// Register a callback handler for a specific actionId (e.g., 'whatsapp', 'tap')
export const defineActionHandler = (actionId, handlerFn) => actionHandlersMap.set(actionId, handlerFn)

// Unregister action types on device
export const unregisterNotificationActions = async () => {
  if (Capacitor.getPlatform() === 'web') return
  const types = Array.from(actionTypesMap.keys()).map(id => ({ id, actions: [] }))
  if (types.length) {
    await LocalNotifications.registerActionTypes({ types })
  }
}

// Register all defined action types with Capacitor
export const registerNotificationActions = async () => {
  if (Capacitor.getPlatform() === 'web') return

  const types = Array
    .from(actionTypesMap.entries())
    .map(([id, actions]) => ({ id, actions }))

  if (types.length) await LocalNotifications.registerActionTypes({ types })
}

let listenersRegistered = false

export const removeActionListeners = async () => {
  if (Capacitor.getPlatform() === 'web') return
  if (!listenersRegistered) return
  listenersRegistered = false

  await LocalNotifications.removeAllListeners()
}

export const addActionListeners = async () => {
  if (Capacitor.getPlatform() === 'web') return
  if (listenersRegistered) return
  listenersRegistered = true

  LocalNotifications.addListener('localNotificationActionPerformed', async (notification) => {
    const { actionId, notification: notif } = notification
    const handler = actionHandlersMap.get(actionId)

    if (handler) {
      await handler(notif)
    } else {
      console.warn(`[Notification.Action] No handler registered for actionId: ${actionId}`)
    }

    // Refresh OS queue state after action completion
    await matchState()
  })
}