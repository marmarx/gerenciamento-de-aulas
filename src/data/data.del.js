import { db } from '@/db/db.definition'
import { batchCRUD } from '@/db/db.batch'
import { toastShow } from '@/modules/toast/toastShow'

// remove data abstraction
const removeData = async (fn, id, label) => {
  const ok = await toastShow(`Deseja remover ${label}?`, 'Esta ação não pode ser desfeita.', true)

  if (!ok && ok !== null) return

  try {
    await fn(id)
    if(label) toastShow(null, `Removido com sucesso!`)
  }
  catch(e) {
    if(label) toastShow(null, `Erro ao remover ${label}`)
    throw new Error(`Failed to delete: ${label}`, e)
  }
}

// delete event and payment
const deleteEvent   = async (id) => await db.events  .delete(id)
const deletePayment = async (id) => await db.payments.delete(id)

// delete student by id -> remove all events and payments related
const deleteStudent = async (studentId) => {
  await batchCRUD(['students', 'events', 'payments'], async ({ students, events, payments }) => {
    await events  .table.where('id_student').equals(studentId).delete()
    await payments.table.where('id_student').equals(studentId).delete()
    await students.table.delete(studentId)
  })
}

// delete multiple items -> array of ids
const deleteStudents = async (ids) => await db.students.bulkDelete(ids)
const deleteEvents   = async (ids) => await db.events.  bulkDelete(ids)
const deletePayments = async (ids) => await db.payments.bulkDelete(ids)

// remove all data -> wipe out
const deleteStorage = async () => {
  await batchCRUD(['students', 'events', 'payments'], async () => {
    await db.students.clear()
    await db.events  .clear()
    await db.payments.clear()
  })
}

// default functions
const removeStudent = (id, fn = deleteStudent) => removeData(fn, id, 'estudante')
const removeEvent   = (id, fn = deleteEvent  ) => removeData(fn, id, 'aula'     )
const removePayment = (id, fn = deletePayment) => removeData(fn, id, 'pagamento')
const clearStorage  = ()   => removeData(deleteStorage, null, 'todos os dados')

export const del = {
  student: removeStudent,
  event:   removeEvent,
  payment: removePayment,

  students: deleteStudents,
  events:   deleteEvents,
  payments: deletePayments,

  all:     clearStorage,
  silent:  deleteStorage
}