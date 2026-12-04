import { db } from '@/db/db.definition'

import { findWeekday } from "@/helpers/helpers.week"
import { horaBR } from "@/helpers/helpers.time"
import { eventValue } from '@/stores/events.helpers'

/* Local helpers */
const isChargable = (e) => (e.chargeCancelation ? e.status !== 'scheduled' : e.status === 'done')

const isPaid = (chargable, value, canc, balance) => {
  if (!chargable) return false
  if (canc && value === 0) return true
  return balance >= 0
}

/* Map Students */
const mapStudents = (students) => {
  const myMap = new Map()
  if (students.length === 0) return myMap
  
  students.forEach(s => {
    if(!myMap.has(s.id_student))
      myMap.set(s.id_student, s)
  })

  return myMap
}

/* Map Names */
const mapNames = (students) => {
  const myMap = new Map()
  if (students.length === 0) return myMap
  
  students.forEach(s => {
    if(!myMap.has(s.id_student))
      myMap.set(s.id_student, s.student_name)
  })

  return myMap
}

/* Calculates student's lifetime numbers and balance from raw event/payment arrays */
const calculateStudentNumbers = (events = [], payments = []) => {
  const total = events.length
  const paymentSum = payments.reduce((t, p) => t + (p.value || 0), 0)

  const evts = events.reduce((acc, e) => {
    if (e.status === 'scheduled') acc.scheduled++
    else if (e.status === 'canceled') acc.canceled++
    else if (e.status === 'done') acc.done++

    if (e.rescheduled) acc.rescheduled++

    const value = eventValue(e)
    acc.revenue += value
    acc.balance -= value

    const done = e.status === 'done'
    acc.hours += done ? e.duration : 0
    
    const chargable = isChargable(e)
    acc.chargable += Number(chargable)
    acc.amountOwn += chargable ? value : 0

    const paid = isPaid(chargable, value, e.chargeCancelation, acc.balance)
    acc.paid += Number(paid)

    return acc
  }, {
    scheduled: 0, canceled: 0, done: 0, rescheduled: 0, hours: 0,
    chargable: 0, paid: 0, amountOwn: 0, revenue: 0, balance: paymentSum
  })

  const unpaid = evts.chargable - evts.paid
  const outstanding = paymentSum - evts.revenue // evts.revenue - paymentSum

  return { total, outstanding, unpaid, ...evts, paymentSum }
}

/* Calculates student's lifetime balance */
const calculateStudentBalance = (events = [], payments = []) => {
  const totalPayments = payments.reduce((acc, p) => acc + (p.value || 0), 0)

  const totalCharges = events.reduce((acc, e) => {
    return isChargable(e) ? acc + eventValue(e) : acc
  }, 0)

  return totalPayments - totalCharges
}

/* Defines a student's weekly schedule -> return string: 'Tue 15h30 • Thu 16h' */
const studentSchedule = (weekly_schedule = []) => {
  const schedule = weekly_schedule.filter(e => e.weekDay || e.timeDay)
  if(!schedule.length) return 'Nenhum horário'

  return schedule
    .map(e => `${findWeekday(e.weekDay, false).label} ${horaBR(e.timeDay)}`)
    .join('  •  ')
}

/* Fetches student's lifetime data from Dexie */
const fetchStudentTables = async (studentId) => {
  const [events, payments] = await Promise.all([
    db.events  .where('id_student').equals(studentId).toArray(),
    db.payments.where('id_student').equals(studentId).toArray()
  ])
  return { events, payments }
}


const studentBalance = async (studentId) => {
  if (!studentId) return null

  const { events, payments } = await fetchStudentTables(studentId)
  return calculateStudentBalance(events, payments)
}

const studentTotals = async (studentId) => {
  if (!studentId) return null

  const { events, payments } = await fetchStudentTables(studentId)
  const totals = calculateStudentNumbers(events, payments)

  const student = await db.students.get(studentId)
  return { ...student, totals }
}

const studentsStatus = async (students = []) => {
  if (students.length === 0) return { active: [], paused: [] }

  const studentPromises = students.map(async (s) => {
    const balance = await studentBalance(s.id_student)

    return {
      id: s.id_student,
      name: s.student_name,
      weekly: studentSchedule(s.weekly_schedule),
      paused: s.paused,
      balance,
    }
  })

  const studentObjects = await Promise.all(studentPromises)

  const active = studentObjects.filter(s => !s.paused)
  const paused = studentObjects.filter(s => s.paused)

  active.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()))
  paused.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()))
  
  return { active, paused }
}

export const service = {
  mapNames,
  studentTotals, studentsStatus,
  calculateStudentNumbers, calculateStudentBalance,
}