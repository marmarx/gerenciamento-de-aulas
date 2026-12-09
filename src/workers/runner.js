/*
 * Location: @/src/workers/runner.js
 * Background workers run in a limited JS engine environment (JavaScriptCore on iOS, V8 on Android).
 * Headless JS worker: no Vue, Pinia, or DOM/window dependencies. No imports.
 * Stick to raw IndexedDB or standard JavaScript logic.
 * APP_NAME must match notification.db.definition.ts.
 */

const APP_NAME = 'gestaoDeAulas'
const MAX_BATCH = 50

// Self-contained IndexedDB fetcher (since Dexie wrappers might depend on DOM window)
const getPendingFromIDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(`${APP_NAME}-notifications`)

    request.onerror = () => reject(request.error)
    request.onsuccess = (event) => {
      const db = event.target.result
      if (!db.objectStoreNames.contains('notifications')) {
        return resolve([])
      }

      const tx = db.transaction(['notifications'], 'readonly')
      const store = tx.objectStore('notifications')
      const getAll = store.getAll()

      getAll.onsuccess = () => resolve(getAll.result || [])
      getAll.onerror = () => reject(getAll.error)
    }
  })
}

const toNumericId = (rawId, fallbackIndex) => {
  if (typeof rawId === 'number' && Number.isFinite(rawId)) return rawId
  const parsed = Number(rawId)
  if (Number.isFinite(parsed) && parsed > 0) return parsed
  return Date.now() + fallbackIndex
}

// Event listener triggered by the Background Runner system
addEventListener('syncNotifications', async (resolve, reject) => {
  try {
    const now = Date.now()
    const allNotifs = await getPendingFromIDB()

    const upcoming = allNotifs
      .filter(
        (n) =>
          !n.triggered &&
          n.schedule?.at &&
          new Date(n.schedule.at).getTime() > now
      )
      .sort((a, b) => new Date(a.schedule.at) - new Date(b.schedule.at))
      .slice(0, MAX_BATCH)

    if (upcoming.length > 0 && typeof CapacitorNotifications !== 'undefined') {
      const notifications = upcoming.map((n, idx) => ({
        id: toNumericId(n.id ?? n.uuid, idx),
        title: n.title || 'Lembrete de aula',
        body: n.body || '',
        scheduleAt: new Date(n.schedule.at),
        extra: n.extra || {}
      }))

      await CapacitorNotifications.schedule({ notifications })
    }

    resolve({ status: 'success', scheduledCount: upcoming.length })
  } catch (err) {
    reject(err)
  }
})