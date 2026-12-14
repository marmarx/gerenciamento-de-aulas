import { db } from '@/db/db.definition'
import { eventValue } from '@/stores/events.helpers'
import { monthLabel, dateLabel } from '@/helpers/helpers.date'
import { weekLabel } from '@/helpers/helpers.week'
import { timeISO, horaBR, formatDuration } from '@/helpers/helpers.time'
import { currency } from '@/helpers/helpers.text'

/*
  - all classes and payments
  - running balance
  - filtered by student
*/

const statementStamp = (epoch, showTime = true) => `${weekLabel(epoch)}, ${dateLabel(epoch)}${showTime ? ` • ${horaBR(timeISO(epoch))}` : ''}`
const statementDetails = (i) => `${i.experimental ? 'Experimental' : currency(i.cost)} • ${formatDuration(i.duration * 60)}`

export const prepareTransactionEntry = (item) => {
  const isEvent = !!item.id_event

  return {
    id: isEvent ? item.id_event : item.id_pay,
    id_student: item.id_student,
    type: isEvent ? 'Aula' : 'Pagamento',
    epoch: item.epoch,
    experimental: isEvent ? item.experimental : false,
    cost: isEvent? item.cost : 0,
    duration: isEvent ? item.duration : 0,
    total: isEvent ? -eventValue(item) : (item.value || 0),
    dateStamp: statementStamp(item.epoch, isEvent),
    details: isEvent ? statementDetails(item) : null,
    status: isEvent ? item.status : null
  }
}

const calculateStatementRunningBalance = (events = [], payments = []) => {
  const groups = {}
  let runningBalance = 0

  const transactions = [...events, ...payments].sort((a, b) => a.epoch - b.epoch)

  for (const item of transactions) {
    const monthKey = monthLabel(item.epoch, undefined, true)
    
    if (!groups[monthKey]) groups[monthKey] = { label: monthKey, balance: 0, items: [] }

    const entry = prepareTransactionEntry(item)
    runningBalance += entry.total
    
    groups[monthKey].items.unshift(entry)
    groups[monthKey].balance = runningBalance
  }

  return groups
}

export const fetchStudentStatement = async (studentId) => {
  if (!studentId) return {}

  const [events, payments] = await Promise.all([
    db.events  .where('id_student').equals(studentId).toArray(),
    db.payments.where('id_student').equals(studentId).toArray()
  ])

  return calculateStatementRunningBalance(events, payments)
}