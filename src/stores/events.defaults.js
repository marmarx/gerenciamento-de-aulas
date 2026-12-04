import { ref, watch } from 'vue'

import { useSettings  } from '@/stores/settings.store'
import { useStudents } from '@/stores/students.store'

import { getCandidates } from '@/stores/events.service'
import { overlap, reportOverlaps } from '@/stores/events.compare'

import { temporal } from '@/helpers/helpers.temporal'
import { fallbackNumber, fallbackBool, debounce } from '@/helpers/helpers.utility'

export function useEventDefaults(event) {
  const studentStore = useStudents()
  const settings = useSettings().settings
  
  // WATCHER: change student -> load student defaults
  watch(() => event.value.id_student, async (newId, oldId) => {
    const oldStudent = await studentStore.getSt(oldId)
    const newStudent = await studentStore.getSt(newId)
    if (!newStudent) return

    const fallBackNum = key => fallbackNumber(event.value, newStudent, settings, key)
    const fallBackBol = key => fallbackBool  (event.value, newStudent, settings, key)

    // Use the old student's values to detect if user changed them manually -> true: keep unchanged
    const check = (key) => event.value[key] === oldStudent?.[key] || event.value[key] === null

    const numKeys = ['cost', 'duration', 'freeCancelationBefore', 'cancelationFee', 'minutesBefore']
    numKeys.forEach(k => { if (check(k)) event.value[k] = fallBackNum(k) })

    if (check('variableCost')) event.value.variableCost = fallBackBol('variableCost')
    if (check('chargeCancelation')) event.value.chargeCancelation = fallBackBol('chargeCancelation')
  })

  
  // OVERLAP DETECTION
  const overlapReport = ref('')

  const checkOverlap = async (e) => {
    if (!e.epoch || !e.duration || e.status === 'canceled') {
      overlapReport.value = ''
      return
    }

    // define the upper boundary using the event's end date
    const epochEnd = temporal.add(e.epoch, { minutes: e.duration })
    const end = temporal.dateEnd(epochEnd, e.timezone)

    // query events whose startEpoch is lesser than end
    const overlapCandidates = await getCandidates(end)

    const overlapEvents = overlapCandidates.filter(ev => {
      if (ev.id_event === e.id_event)             return false  // skip self
      if (ev.status === 'canceled' || ev.deleted) return false  // skip canceled and deleted events
      if (!ev.epoch || !ev.duration)              return false  // avoid crashes

      return overlap(e, ev)
    }) || []

    overlapReport.value = reportOverlaps(e, overlapEvents, studentStore.getStName)
  }
  
  // prevent hammering IndexedDB on rapid input changes
  const debouncedCheckOverlap = debounce((e) => checkOverlap(e), 300)

  // () => [event.value.id_student, event.value.epoch, event.value.duration, event.value.status],
        
  watch(
    () => ['id_student', 'epoch', 'duration', 'status'].map(key => event.value?.[key]),
    () => debouncedCheckOverlap(event.value),
    { deep: true }
  )

  return { overlapReport }
}
