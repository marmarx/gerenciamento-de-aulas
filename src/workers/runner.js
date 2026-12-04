/*
-> notification scheduler
//location: @/src/workers/runner.js

Background workers run in a limited JS engine environment (JavaScriptCore on iOS, V8 on Android).
Do not import Vue, Pinia, or UI components inside this worker file.
Stick to raw IndexedDB or standard JavaScript logic.

*** APP_NAME must match between runner.js and notification.db.definition.ts ***
*/

import { BackgroundRunner } from '@capacitor/background-runner'

const APP_NAME = 'gestaoDeAulas'

// Self-contained IndexedDB fetcher (since Dexie wrappers might depend on DOM window)
const getPendingFromIDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(`${APP_NAME}-notifications`) // Your IDB database name

    request.onerror = () => reject(request.error)
    request.onsuccess = (event) => {
      const db = event.target.result
      if (!db.objectStoreNames.contains('notifications')) {
        return resolve([])
      }
      
      const transaction = db.transaction(['notifications'], 'readonly')
      const store = transaction.objectStore('notifications')
      const getAll = store.getAll()

      getAll.onsuccess = () => resolve(getAll.result || [])
      getAll.onerror = () => reject(getAll.error)
    }
  })
}

// Event listener triggered by the Background Runner system
addEventListener('syncNotifications', async (resolve, reject) => {
  try {
    const now = Date.now()
    const allNotifs = await getPendingFromIDB()

    // 1. Filter and sort upcoming notifications
    const upcoming = allNotifs
      .filter(n => !n.triggered && n.schedule?.at && new Date(n.schedule.at).getTime() > now)
      .sort((a, b) => new Date(a.schedule.at) - new Date(b.schedule.at))

    // 2. Slice top 50: usual Android/iOS limitation
    const batch = upcoming.slice(0, 50)

    // 3. Dispatch native local notification scheduling request
    // CapacitorBackgroundRunner provides system APIs via the event payload or plugin interface
    await CapacitorBackgroundRunner.requestPermission()
    
    // Pass the calculated batch back to native local notifications
    await CapacitorBackgroundRunner.dispatchEvent({
      label: 'scheduleBatch',
      details: { notifications: batch }
    })

    resolve({ status: 'success', scheduledCount: batch.length })
  } catch (err) {
    reject(err)
  }
})