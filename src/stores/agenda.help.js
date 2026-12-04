import { isNumeric, hasContent } from '@/helpers/helpers.utility'
import { temporal } from '@/helpers/helpers.temporal'

// auto-finish existing events
const scheduleAutoFinish = (events = [], offset = 30, getStudent = null) => {
  if (events.length === 0 || !getStudent) return [ null, null ]
  
  let nextDelay = Infinity
  const eventsToUpdate = []
  const now = temporal.now()

  events.forEach(ev => {
    if (ev.status !== 'scheduled' || ev.deleted) return

    const student = getStudent(ev.id_student)
    if (!student || student.paused) return

    const start = ev.epoch
    const threshold = start + (offset * 60 * 1000)
    const overdue = threshold <= now
    if (overdue) { eventsToUpdate.push({ ...ev, status: 'done' }); return }

    const delay = threshold - now
    if (delay < nextDelay) nextDelay = delay
  })

  return [ eventsToUpdate, nextDelay ]
}

// auto-remove existing events
const removeUndonePastEvents = (events = [], offset = 30, grace = 48) => {
  if (events.length === 0) return null

  const eventsToRemove = []
  const now = temporal.now()

  events.forEach(ev => {
    if (ev.added_manually) return             // keep manual events
    if (ev.status !== 'scheduled') return     // keep canceled and done events

    const finishThreshold = ev.epoch + (offset * 60 * 1000)

    const hoursOverdue = (now - finishThreshold) / (60 * 60 * 1000)
    const removalOverdue = hoursOverdue >= grace
    
    if (!removalOverdue) return
    eventsToRemove.push(ev.id_event)
  })

  return eventsToRemove
}

// remove events
const removeScheduledEvents = (students, events) => {
  const eventsToRemove = []
  const pausedStudents = students.map(s => s.id_student)

  events.forEach(ev => {
    if (!pausedStudents.includes(ev.id_student)) return  // keep other students' events unchanged
    if (ev.status !== 'scheduled') return             // keep done and canceled events 
    if (ev.added_manually) return                     // keep manually added events

    eventsToRemove.push(ev.id_event)
  })

  return eventsToRemove
}

// Create new events
const setNewEvent = (student, ms, subject, newEv) => {
  const newEvent = newEv()
  newEvent.id_student = student.id_student

  newEvent.epoch = ms
  newEvent.originalEpoch = ms
  newEvent.timezone = student.timezone ?? newEvent.timezone

  newEvent.subject = subject
  newEvent.status = 'scheduled'
  newEvent.added_manually = false

  newEvent.variableCost = student.variableCost ?? newEvent.variableCost
  newEvent.duration     = student.duration     ?? newEvent.duration
  newEvent.cost         = student.cost         ?? newEvent.cost

  newEvent.minutesBefore = student.minutesBefore ?? newEvent.minutesBefore
  
  newEvent.chargeCancelation     = student.chargeCancelation     ?? newEvent.chargeCancelation
  newEvent.freeCancelationBefore = student.freeCancelationBefore ?? newEvent.freeCancelationBefore
  newEvent.cancelationFee        = student.cancelationFee        ?? newEvent.cancelationFee

  return newEvent
}

const generateEvents = (students, events, numberOfDays, newEv) => {
  if (students.length === 0) return

  const datesToCheck = []
  const now = temporal.now()
  
  for (let d = 0; d <= numberOfDays; d++) {
    const ms = temporal.add(now, { days: d })
    const dateISO = temporal.dateISO(ms)
    const weekDay = temporal.weekday(ms)
    
    datesToCheck.push({ dateISO, weekDay })
  }
  
  const newEventsToAdd = []
  const eventsToRemove = []

  students.forEach(student => {
    if (!student) return       // avoid crashes
    if (student.paused) return // skip paused students
    if (!student.weekly_schedule || student.weekly_schedule.length === 0) return

    const newMs = new Set()

    student.weekly_schedule.forEach(schedule => {
      if (!isNumeric(schedule.weekDay) || !hasContent(schedule.timeDay)) return // skip empty schedule entries

      datesToCheck.forEach(d => {
        if (Number(schedule.weekDay) !== d.weekDay) return

        const ms = temporal.ms(d.dateISO, schedule.timeDay)
        if (ms < now) return

        // check if event has already been created
        if (newMs.has(ms)) return
        newMs.add(ms)

        // check if event already exists within Dexie DB
        const exists = events.find(e => e.id_student === student.id_student && e.originalEpoch === ms)
        if (exists) return
        
        const newEvent = setNewEvent(student, ms, schedule.subject, newEv)
        newEventsToAdd.push(newEvent)
      })
    })
  })

  return { newEventsToAdd, eventsToRemove }
}

const studentSignature = (students = []) => {
  if (students.length === 0) return null

  return students.map(s => {
    const schedule = (s.weekly_schedule || []).flatMap(w => {
      if (!w.weekDay || !w.timeDay) return []
      return [`${w.weekDay}|${w.timeDay}`]
    })
    return `${s.id_student}|${s.paused ? 1 : 0}|${schedule.join('|')}`
  }).join('||')
}

const settingSignature = (s) => `${s.autoCreateEvents}::${s.autoRemovePastEvents}::${s.autoFinishEvents}::${s.autoFinishOffset}::${s.numberOfDays}::${s.removalGraceHours}`

/*
const changedStudentIds = (newSig, oldSig) => {
  const newArr = (newSig || '').split('||')
  const oldArr = (oldSig || '').split('||')

  const changedIds = new Set()
  const minLen = Math.min(newArr.length, oldArr.length)

  // students were changed
  for (let i = 0; i < minLen; i++) {
    if (newArr[i] !== oldArr[i]) {
      const id = newArr[i].split('|')[0]
      if (id) changedIds.add(id)
    }
  }

  // new students were added
  if (newArr.length > oldArr.length) {
    for (let i = oldArr.length; i < newArr.length; i++) {
      const id = newArr[i].split('|')[0]
      if (id) changedIds.add(id)
    }
  }
  // students were removed
  else if (oldArr.length > newArr.length) {
    for (let i = newArr.length; i < oldArr.length; i++) {
      const id = oldArr[i].split('|')[0]
      if (id) changedIds.add(id)
    }
  }

  return [ ...changedIds ]  // set to array
}
*/

export const help = {
  generateEvents, scheduleAutoFinish,
  removeScheduledEvents, removeUndonePastEvents,
  studentSignature, settingSignature
}