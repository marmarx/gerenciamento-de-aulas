import { get } from '@/data/data.get'
import { set } from '@/data/data.set'
import { del } from '@/data/data.del'

import { readFile   } from './migrate.read'
import { exportXLSX } from './migrate.xlsx'
import { exportJSON } from './migrate.write'

import { useSettings  } from '@/stores/settings.store'
const sets = useSettings()

const importData = async (evOrCallback, maybeCallback) => {
  // avoid data collision
  sets.settings.pauseAgenda = true
  await del.silent()
  await sets.clearSettings()

  readFile(evOrCallback, async (payload) => {   
    if (payload.students?.length) await set.students(payload.students)
    if (payload.events?.length)   await set.events  (payload.events)
    if (payload.payments?.length) await set.payments(payload.payments)
    if (payload.settings?.length) await sets.importSettings(payload.settings)
  })

  sets.settings.pauseAgenda = false
  if (typeof maybeCallback === 'function') maybeCallback()
}

const preparePayload = async () => {
  const payload = {}

  payload.students = await get.allStudents()
  payload.events   = await get.allEvents  ()
  payload.payments = await get.allPayments()
  payload.settings = sets.exportSettings()

  return payload
}

const exportData = async () => {
  const payload = await preparePayload()
  await exportJSON(payload)
}

const exportTable = async () => {
  const payload = await preparePayload()
  await exportXLSX(payload)
}

const clearStorage = () => del.all()

export const migrate = { importData, exportData, exportTable, clearStorage }