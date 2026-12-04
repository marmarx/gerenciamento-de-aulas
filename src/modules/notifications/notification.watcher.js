import { checkPermission } from './notification.permission'
import { updateNotification } from './notification.main'

let dirtyTimer = null
const dirtyItems = new Map()

// mark changed items as dirty for future processing
const markDirty = (id, type, itemData, isDelete = false) => {
  dirtyItems.set(id, { id, type, itemData, isDelete })
  queueDirty()
}

// debounce so multiple changes within 5000ms (5 secs) get batched
const queueDirty = () => {
  if (dirtyTimer) clearTimeout(dirtyTimer)
  dirtyTimer = setTimeout(processDirty, 5000)
}

// update notifications for items marked
const processDirty = async () => {
  if (!dirtyItems.size) return

  const items = Array.from(dirtyItems.values())
  dirtyItems.clear()

  for (const item of items) {
    // if needed, change how each type is handeled in here
    if (item.isDelete) await removeNotification(item.id)
    else if (item.itemData) await updateNotification(item.id, item.itemData)
  }
}


// watches over data change => creates/updates/deletes notifications
export const watcher = async (newVal = [], oldVal = [], type, relevantFields = [], transformPayload = null) => {
  const check = await checkPermission()
  if (!check) return

  const safeOld = oldVal || []
  const safeNew = newVal || []

  // 1. Added items
  const addedItems = safeNew.filter(n => !safeOld.find(o => o.id === n.id))
  addedItems.forEach(item => {
    const payload = transformPayload ? transformPayload(item) : item
    markDirty(item.id, type, payload)
  })

  // 2. Removed items
  const removedItems = safeOld.filter(o => !safeNew.find(n => n.id === o.id))
  removedItems.forEach(item => markDirty(item.id, type, null, true))

  // 3. Changed items
  for (const n of safeNew) {
    const o = safeOld.find(e => e.id === n.id)
    if (!o) continue

    const changed = relevantFields.some(key => n[key] !== o[key])
    if (changed) {
      const payload = transformPayload ? transformPayload(n) : n
      markDirty(n.id, type, payload)
    }
  }
}