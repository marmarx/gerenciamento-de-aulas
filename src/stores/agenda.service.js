import { temporal } from '@/helpers/helpers.temporal'
import { get } from '@/data/data.get'

import { help } from '@/stores/agenda.help'
import { useStudents } from '@/stores/students.store'
import { useEvents   } from '@/stores/events.store'
import { useSettings } from '@/stores/settings.store'

const getFutureEvents = async () => {
  const today = temporal.ms(temporal.dateISO())
  const futureEvents = await get.futureEvents(today)
  return futureEvents
}

const getStudentsByStatus = async (status) => {
  const studentStore = useStudents()
  const allStudents = studentStore.students // await get.allStudents()
  return allStudents.filter(s => s.paused === status)
}

// --- GENERATE EVENTS ---
// generate weekly recurring events
const generateEvents = async () => {
  const settings = useSettings().settings
  if (!settings.autoCreateEvents) return
  
  const activeStudents = await getStudentsByStatus(false)
  if (activeStudents.length === 0) return
  
  // eventStore.future is already in memory, an updated snapeshot is better to avoid duplicates
  const futureEvents = await getFutureEvents()
  
  const numberOfDays = Number(settings.numberOfDays ?? 0)
  
  const eventStore = useEvents()
  const { newEventsToAdd, eventsToRemove } = help.generateEvents(activeStudents, futureEvents, numberOfDays, eventStore.newEv)
  
  if (newEventsToAdd?.length > 0) await eventStore.upEvs (newEventsToAdd)
  if (eventsToRemove?.length > 0) await eventStore.delEvs(eventsToRemove)
}

// --- REMOVE EVENTS ---
// remove scheduled events for paused students OR for specific student
const removeScheduledEvents = async () => {
  const pausedStudents = await getStudentsByStatus(true)
  if (pausedStudents.length === 0) return
  
  const eventStore = useEvents()
  const scheduledEvents = eventStore.scheduled // await get.scheduledEvents()
  if (scheduledEvents.length === 0) return
  
  const eventsToRemove = help.removeScheduledEvents(pausedStudents, scheduledEvents)
  if (eventsToRemove.length === 0) return
  
  await eventStore.delEvs(eventsToRemove)
}

// remove undone past events (auto remove logic) - canceled or scheduled
const stripUndonePastEvents = async () => {
  const settings = useSettings().settings
  if (!settings.autoFinishEvents && !settings.autoRemovePastEvents) return
  
  const eventStore = useEvents()
  const scheduledEvents = eventStore.scheduled // await get.scheduledEvents()
  if (scheduledEvents.length === 0) return
  
  const offset = Number(settings.autoFinishOffset ) ?? 30
  const grace  = Number(settings.removalGraceHours) ?? 48
  
  const eventsToRemove = help.removeUndonePastEvents(scheduledEvents, offset, grace)
  if (eventsToRemove.length === 0) return
  
  await eventStore.delEvs(eventsToRemove)
}

export const service = { generateEvents, removeScheduledEvents, stripUndonePastEvents }