import { studentsCRUD, eventsCRUD, paymentsCRUD } from '@/db/db.CRUD'

const updateStudent = async (payload) => {
  const id = payload?.id_student || null
  if(!id) throw new Error('Student id not found, failed to update')
  
  try {
    await studentsCRUD.save(payload)
  }
  catch(e) {
    throw new Error(`Failed to update student ${id}`)
  }
}

const updateEvent = async (payload) => {
  const id = payload?.id_event || null
  if(!id) throw new Error('Event id not found, failed to update')
  
  try {
    await eventsCRUD.save(payload)
    // console.log(`Event updated: ${id}`)
  }
  catch(e) {
    throw new Error(`Failed to update event ${id}`)
  }
}

const updatePayment = async (payload) => {
  const id = payload?.id_pay || null
  if(!id) throw new Error('Payment id not found, failed to update')
  
  try {
    await paymentsCRUD.save(payload)
  }
  catch(e) {
    throw new Error(`Failed to update payment ${id}`)
  }
}

const putStudents = async (payload) => await studentsCRUD.bulkSave(payload)
const putEvents   = async (payload) => await eventsCRUD  .bulkSave(payload)
const putPayments = async (payload) => await paymentsCRUD.bulkSave(payload)


export const set = {
  student: updateStudent,
  event:   updateEvent,
  payment: updatePayment,

  students: putStudents,
  events:   putEvents,
  payments: putPayments
}