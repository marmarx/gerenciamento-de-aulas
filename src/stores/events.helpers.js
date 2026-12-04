import { formatDuration } from "@/helpers/helpers.time"
import { fallbackNumber, fallbackBool } from '@/helpers/helpers.utility'

import { useStudents } from '@/stores/students.store'
import { useSettings  } from "@/stores/settings.store"

// a || b -> 0, '', null and undefined are falsy and defaults to b
// a ?? b -> only null and undefined are falsy -> 0 and '' are truthy

// calculate event total cost -> returns number
const eventValue = (e) => {
  if (!e) return 0
  if (e.experimental || e.deleted) return 0
  
  const studentStore = useStudents()
  const student = studentStore.students.find(s => s.id_student === e.id_student)
  if (!student) return 0

  let cancelationFee = 100
  
  const settings = useSettings().settings
  const fallBack = key => fallbackNumber(e, student, settings, key)

  if (e.status === 'canceled') {
    if (!e.chargeCancelation) return 0    // event policy -> cancelations may not be charged
    if (!e.cancelationFee) return 0       // cancelation fee is 0% -> no charge
    if (!e.canceledAt) return 0           // buggy entry, safe guard

    const grace = fallBack('freeCancelationBefore')
    
    const canceledEarly  = e.epoch - e.canceledAt > (grace * 60 * 60 * 1000) // hours -> miliseconds
    if (canceledEarly) return 0         // within grace period

    cancelationFee = fallBack('cancelationFee')
  }

  const cost = fallBack('cost')
  if (!e.variableCost) return cost * (cancelationFee / 100)

  const duration = Number(e.duration / 60) || Number(settings.duration / 60) // 0 is not valid
  return duration * cost * (cancelationFee / 100)
}

// determine event cancelation policy -> returns string
const eventCancelPolicy = (e) => {
  if (!e) return 'Error: event not found'

  const studentStore = useStudents()
  const student = studentStore.students.find(s => s.id_student === e.id_student)
  if (!student) return 'Student not found'

  const settings = useSettings().settings
  const fallBackNum = key => fallbackNumber(e, student, settings, key)
  const fallBackBol = key => fallbackBool  (e, student, settings, key) 

  const chargeCancelation     = fallBackBol('chargeCancelation')
  const freeCancelationBefore = fallBackNum('freeCancelationBefore')
  const cancelationFee        = fallBackNum('cancelationFee')

  if (!chargeCancelation || !cancelationFee) return 'Cancelamento gratuíto'
  return `Cancelamento gratuito até ${formatDuration(freeCancelationBefore * 60)} antes do horário da aula, após é cobrado ${cancelationFee}% do valor`
}

export { eventValue, eventCancelPolicy }
