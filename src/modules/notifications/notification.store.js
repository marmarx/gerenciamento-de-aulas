/*
*** APP_NAME must match between runner.js and notification.db.definition.ts ***
*/

import { watch, onMounted, onBeforeUnmount } from 'vue'
import { defineStore } from 'pinia'
import { App } from '@capacitor/app'

import { notificationPermission } from './notification.permission'
import { removeDeliveredNotifications } from './notification.cancel'
import { createNotification, updateNotification, removeNotification, matchState } from './notification.main'

import { initNotificationConfig } from './notification.config'
import { registerNotificationActions, addActionListeners, unregisterNotificationActions, removeActionListeners } from './notification.actions'
import { initBackgroundRunner } from './notification.background'
import { watcher } from './notification.watcher'

export const useNotifications = defineStore('notifications', () => {

  // ACTIONS
  const create = (payload) => createNotification(payload)
  const update = (uuid, payload) => updateNotification(uuid, payload)
  const remove = (uuid) => removeNotification(uuid)

  // WATCHERS
  const setupWatcher = async (listRef, type, relevantFields, transformPayload) => {
    watch(
      listRef,
      async (newVal, oldVal) => { await watcher(newVal, oldVal, type, relevantFields, transformPayload) },
      { deep: true }
    )
  }

  // HOOKS
  let listener = null

  onMounted(async () => {
    if (listener) return
    await removeDeliveredNotifications()

    const permission = await notificationPermission()  // Active request -> ask the user if they allow notifications
    if(!permission) return
    initNotificationConfig()
    await registerNotificationActions()
    await addActionListeners()
    await initBackgroundRunner()

    listener = App.addListener('appStateChange', async (state) => {
      if (!state.isActive) return
      await matchState()
    })
  })

  onBeforeUnmount(async () => {
    if(!listener) return
    await removeActionListeners()
    await unregisterNotificationActions()
    listener.remove()
  })

  return { create, update, remove, setupWatcher }
})
