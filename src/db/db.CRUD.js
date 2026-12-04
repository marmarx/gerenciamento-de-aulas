/* @/stores/database/database.CRUD.js */

import { db } from "@/db/db.definition"
import { live } from "@/db/db.live"

const createCRUD = (table) => ({
  create: (data)   => table.add(data),           // insert only -> fails if primary key already exists
  save:   (data)   => table.put(data),           // insert or replace -> overwrites
  update: (id, up) => table.update(id, up),      // update necessary fields only -> fails silently if id doesn't exist -> prefer put()
  delete: (id)     => table.delete(id),

  // bulk changes -> faster, cleaner, reduced DB overhead
  bulkCreate: (array)   => table.bulkAdd(array),       // array of itens [{}, {}]
  bulkSave:   (array)   => table.bulkPut(array),       // array of itens [{}, {}]
  bulkUpdate: (updates) => table.bulkUpdate(updates),  // payload
  bulkDelete: (ids)     => table.bulkDelete(ids),      // array of ids ['', '']
  
  // read + live read
  read: (id) => table.get(id),
  live: (fn) => live(() => fn(table)),

  // clear
  clear: () => table.clear(),
})

const studentsCRUD = createCRUD(db.students)
const eventsCRUD   = createCRUD(db.events)
const paymentsCRUD = createCRUD(db.payments)

export { createCRUD, studentsCRUD, eventsCRUD, paymentsCRUD }