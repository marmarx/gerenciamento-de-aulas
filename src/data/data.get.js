import { db } from '@/db/db.definition'

const getAllStudents = () => db.students.orderBy('student_name').toArray()
const getAllEvents   = () => db.events  .orderBy('epoch').toArray()
const getAllPayments = () => db.payments.orderBy('epoch').toArray()

const getStudents = (ids) => db.students.bulkGet(ids)
const getEvents   = (ids) => db.events  .bulkGet(ids)
const getPayments = (ids) => db.payments.bulkGet(ids)

const getStudent = (id) => db.students.get(id)
const getEvent   = (id) => db.events  .get(id)
const getPayment = (id) => db.payments.get(id)

const getStudentEvents   = (id) => db.events  .where('id_student').equals(id).toArray()
const getStudentPayments = (id) => db.payments.where('id_student').equals(id).toArray()

const getFutureEvents = async (today) =>
  await db.events
    .where('epoch')
    .above(today)
    // .reverse()
    .toArray()

const getScheduledEvents = async () =>
  await db.events
    .where('status')
    .equals('scheduled')
    .filter(e => !e.deleted)
    .toArray()

const getEventsInRange = async (start, end) => 
  await db.events
    .where('epoch')
    .between(start, end, true, true)
    .toArray()


export const get = {
  allStudents: getAllStudents,
  allEvents:   getAllEvents,
  allPayments: getAllPayments,

  students: getStudents,
  events:   getEvents,
  payments: getPayments,

  student: getStudent,
  event:   getEvent,
  payment: getPayment,

  studentEvents:   getStudentEvents,
  studentPayments: getStudentPayments,

  eventsInRange:   getEventsInRange,
  futureEvents:    getFutureEvents,
  scheduledEvents: getScheduledEvents,
}