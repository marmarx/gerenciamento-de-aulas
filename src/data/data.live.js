import { db } from '@/db/db.definition'
import { live as liveQ } from '@/db/db.live'

const getStudents = () => liveQ(() => db.students.orderBy('student_name').toArray())
const getEvents   = () => liveQ(() => db.events  .orderBy('epoch').toArray())
const getPayments = () => liveQ(() => db.payments.orderBy('epoch').toArray())

const getStudent = (id) => liveQ(() => db.students.get(id), null)
const getEvent   = (id) => liveQ(() => db.events  .get(id), null)
const getPayment = (id) => liveQ(() => db.payments.get(id), null)

const getStudentEvents = (id) =>
  liveQ(async () => {
    const events = await db.events.where('id_student').equals(id).toArray()
    return events.sort((a, b) => a.epoch - b.epoch)
  })

const getStudentPayments = (id) =>
  liveQ(async () => {
    const payments = await db.payments.where('id_student').equals(id).toArray()
    return payments.sort((a, b) => a.epoch - b.epoch)
  })

  //
const getFutureEvents = (today) =>
  liveQ(() => db.events
    .where('epoch')
    .above(today)
    .filter(e => !e.deleted)
    // .reverse()
    .toArray()
  )

  //
const getScheduledEvents = () =>
  liveQ(() => db.events
    .where('status')
    .equals('scheduled')
    .filter(e => !e.deleted)
    // .reverse()
    .toArray()
  )


export const live = {
  students: getStudents,
  events:   getEvents,
  payments: getPayments,

  student: getStudent,
  event:   getEvent,
  payment: getPayment,

  studentEvents:   getStudentEvents,
  studentPayments: getStudentPayments,

  futureEvents:    getFutureEvents,
  scheduledEvents: getScheduledEvents,
}

/*
db.table       -> returns a table
db.table.where -> returns a collection

table.filter() vs collection.and()
.filter() cannot be used on collections
.and()    cannot be used on tables

table.orderBy() vs table.where()
.where(key)   automatically sort items using key
.orderBy(key) can only be used on tables
.reserve()    can only be used on collections

In order to sort using a different key:
(a) sort after fetching, or
(b) use a compound key, which sorts in order of apperance [first_name+last_name] vs [last_name+first_name]
*/


