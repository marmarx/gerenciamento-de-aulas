import { db } from "./notification.db.definition"

/*
--- IndexedDB CRUD ---
table.add       insert only -> fails if primary key already exists
table.put       insert or replace -> overwrites
table.update    update necessary fields only -> fails silently if id doesn't exist -> prefer put()
table.delete    delete by id
*/

export const scheduledNotifications = async () =>  
  await db.notifications
    .where("triggered")
    .equals(false)
    .toArray()

const createCrud = (table) => ({
  read:   (uuid)   => table.get(uuid),
  save:   (data)   => table.put(data),
  update: (id, up) => table.update(id, up),
  delete: (uuid)   => table.delete(uuid),

  // bulk changes -> faster, cleaner, reduced DB overhead
  bulkSave:   (array)   => table.bulkPut(array),       // array of itens [{}, {}]
  bulkDelete: (uuids)   => table.bulkDelete(uuids),    // array of uuids ['', '']
})

export const notifCRUD = createCrud(db.notifications)

// All-in -> all data is changed in a single transaction or nothing is changed (ensures consistency)
export const joinedCRUD = async (tableName, fn) => {
  const table = db[tableName]

  await db.transaction('rw', table, async () => {
    await fn(createCrud(table))
  })
}

export const clearDB = async () => {
  try { db.notifications.clear() }
  catch(e) { console.log('[Notifications.DB] Failed to clear DB', e) }
}

/*
--- USAGE ---
await notificationDB.read(uuid)
await notificationDB.save(newNotification)
await notificationDB.delete(uuid)

await joinedCRUD('notifications', async (crud) => {
  const existing = await crud.read(uuid)
  if (existing) await crud.delete(uuid)

  await crud.save(newNotifications)
})
*/