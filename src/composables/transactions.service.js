import { db } from "@/db/db.definition"
import { monthLabel } from "@/helpers/helpers.date"
import { prepareTransactionEntry } from "./statement.service"

/* --- CLASSES and PAYMENTS --- */
/*
  - all classes or payments
  - monthly total
  - allow filtering by student
*/

export const monthlyTotal = (newItems, groups = {}) => {
  for (const item of newItems) {
    const monthKey = monthLabel(item.epoch, undefined, true)

    if (!groups[monthKey]) groups[monthKey] = { label: '', total: 0, items: [] }

    const entry = prepareTransactionEntry(item)
    const total = groups[monthKey].total + entry.total
    
    groups[monthKey].label = monthKey
    groups[monthKey].items.push(entry)
    groups[monthKey].total = total
  }

  return groups
}

export const fetchTransactions = async (tableName, id, offset = 0, limit = 50) => {
  if (id) {
    const collection = db.table(tableName).where('id_student').equals(id)
    const [size, newItems] = await Promise.all([
      collection.count(),
      collection.clone().reverse().offset(offset).limit(limit).toArray()
    ])
    return { newItems, size }
  }
  else {
    const table = db.table(tableName)
    const [size, newItems] = await Promise.all([
      table.count(),
      table.orderBy('epoch').reverse().offset(offset).limit(limit).toArray()
    ])
    return { newItems, size }
  }
}