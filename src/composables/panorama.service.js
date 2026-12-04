import { db } from '@/db/db.definition'

import { formatList } from '@/helpers/helpers.text'
import { eventValue } from '@/stores/events.helpers'
import { service } from '@/stores/students.service'

/*
  For a given period, totals by student:
  - number of scheduled, canceled, done, paid and unpaid classes
  - total invoiced, revenued, and own
  - most frequent, most faulty, and the most debtor student
*/

/* Fetches events and payments using compound index `[id_student+epoch]` */
const fetchPanoramaData = async (studentId, startEpoch, endEpoch) => {
  const [events, payments] = await Promise.all([
    db.events
      .where('[id_student+epoch]')
      .between([studentId, startEpoch], [studentId, endEpoch], true, true)
      .toArray(),
    db.payments
      .where('[id_student+epoch]')
      .between([studentId, startEpoch], [studentId, endEpoch], true, true)
      .toArray()
  ])
  return { events, payments }
}

const calcRate = (n, m) => m ? Math.floor(100 * n / m) / 100 : 0

export const calculatePeriodTotals = async (students = [], startEpoch, endEpoch, showPaused = false) => {
  const resultMap = new Map()
  let totalRevenue = 0
  const mostFrequent = []
  const mostCanceled = []
  const mostDebtor   = []
  const greateast  = { freq: 0, canc: 0, debt: 0 }
  const grandtotal = {
    scheduled: 0, canceled: 0, done: 0, rescheduled: 0,
    chargable: 0, paid: 0, revenue: 0, paymentSum: 0, balance: 0
  }

  if (!startEpoch || !endEpoch || !students.length) return { map: resultMap, totalRevenue, mostDebtor, mostFrequent }

  for (const s of students) {
    if (!s.id_student || resultMap.has(s.id_student)) continue

    const { events, payments } = await fetchPanoramaData(s.id_student, startEpoch, endEpoch)
    const totals  = service.calculateStudentNumbers(events, payments)
    const balance = service.calculateStudentBalance(events, payments)

    for (const key in totals) {
      grandtotal[key] += totals[key]
    }

    const freq = calcRate(totals.done,     totals.total)
    const canc = calcRate(totals.canceled, totals.total)
    const debt = totals.balance
    
    // active students with the highest atendency/frequency rate (done over scheduled)
    if (freq >= greateast.freq) {
      if (totals.total === 0) continue
      if (!showPaused && s.paused) continue
      if (freq > greateast.freq) mostFrequent.length = 0
      mostFrequent.push(s.student_name)
      greateast.freq = freq
    }

    // active students with the highest cancelation rate (canceled over scheduled)
    if (canc >= greateast.canc) {
      if (totals.total === 0) continue
      if (!showPaused && s.paused) continue
      if (canc > greateast.canc) mostCanceled.length = 0
      mostCanceled.push(s.student_name)
      greateast.canc = canc
    }

    // students with the greatest debt (smallest balance)
    if (debt <= greateast.debt) {
      if (totals.total === 0) continue
      if (!showPaused && s.paused) continue
      if (debt < greateast.debt) mostDebtor.length = 0
      mostDebtor.push(s.student_name)
      greateast.debt = debt
    }

    totalRevenue += totals.revenue
    resultMap.set(s.id_student, { ...totals, balance, name: s.student_name, id: s.id_student, paused: s.paused })
  }

  const active = showPaused ? students.filter(s => !s.paused).length : students.length

  const mostStudents = {
    frequent: active === mostFrequent.length ? 'todos'   : formatList(mostFrequent),
    cancels:  active === mostCanceled.length ? 'ninguém' : formatList(mostCanceled),
    debt:     active === mostDebtor  .length ? 'ninguém' : formatList(mostDebtor)
  }

  return { map: resultMap, totalRevenue, mostStudents, grandtotal }
}

export const calculatePreviousRevenue = async (startEpoch, endEpoch) => {
  if (!startEpoch || !endEpoch) return 0

  const events = await db.events
    .where('epoch')
    .between(startEpoch, endEpoch, true, true)
    .toArray()

  return events.reduce((acc, e) => acc + eventValue(e), 0)
}