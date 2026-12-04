import { db } from "@/db/db.definition"
import { createCRUD } from "@/db/db.CRUD"

// All data is changed in a single transaction
// (if any operation fails, no changes are saved)
export const batchCRUD = async (tableNames, fn) => {
  const names = Array.isArray(tableNames) ? tableNames : [tableNames]
  const tableInstances = names.map(tableName => db[tableName])

  return await db.transaction('rw', tableInstances, async () => {
    // Option A: Provide a lookup function `crud('tableName')`
    const getCrud = (tableName) => createCRUD(db[tableName])

    // Option B: Map each table name directly to its CRUD instance
    const cruds = names.reduce((acc, tableName) => {
      acc[tableName] = createCRUD(db[tableName])
      return acc
    }, {})

    // Pass both options into the callback (or whichever style you prefer)
    return await fn(cruds, getCrud)
  })
}

/*
--- IMPORTANT ---
Dexie tracks transactions by holding onto asynchronous execution scopes.
Avoid calling fetch(), setTimeout(), or non-Dexie promises inside batchCRUD callback.
*/