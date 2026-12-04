import { defineStore } from 'pinia'
import { watch, computed } from 'vue'

import { help } from './agenda.help'
import { service } from './agenda.service'

import { useStudents } from '@/stores/students.store'
import { useEvents   } from '@/stores/events.store'
import { useSettings } from '@/stores/settings.store'

export const useAgendaStore = defineStore('agenda', () => {
  /* --- STORES INITIATION --- */
  const studentStore = useStudents()
  const eventStore = useEvents()
  const settings = useSettings().settings

  /* --- LOCAL STATE --- */
  let autoFinishTimeout = null
  let genTimeout = null

  /* --- METHODS --- */
   // schedule generate events
  const scheduleGenerate = (delay = 100) => {
    if (genTimeout) clearTimeout(genTimeout)

    genTimeout = setTimeout(() => {
      service.generateEvents()
      service.stripUndonePastEvents()
      genTimeout = null
    }, delay)
  }

  // set event status to 'done' automatically
  const scheduleNextAutoFinish = () => {
    clearTimeout(autoFinishTimeout)
    if (!settings.autoFinishEvents) return

    const offset = Number(settings.autoFinishOffset) ?? 30
    const [ eventsToUpdate, nextDelay ] = help.scheduleAutoFinish(eventStore.scheduled, offset, studentStore.getSt)
    
    if (!eventsToUpdate || eventsToUpdate.length === 0) return
    eventStore.upEvs(eventsToUpdate)

    if (nextDelay === Infinity) return  // No events? Nothing to schedule
    autoFinishTimeout = setTimeout(() => scheduleNextAutoFinish(), nextDelay)
  }

  const stopAutoFinish = () => {
    if (autoFinishTimeout) clearTimeout(autoFinishTimeout)
    autoFinishTimeout = null
  }

  /* --- COMPUTED STATE --- */
  const studentsSignature = computed(() => help.studentSignature(studentStore.students))
  const settingsSignature = computed(() => help.settingSignature(settings))

  /* --- WATCHERS --- */
  // wait for eventStore.future and eventStore.scheduled to load from Dexie
  watch(
    () => eventStore.isLoaded,
    (loaded) => {
      if (!loaded) return
      if (settings.pauseAgenda) return

      scheduleGenerate(0)
      service.removeScheduledEvents()
    },
    { immediate: true, once: true }
  )

  // watch changes in students
  watch(studentsSignature, (newSig, oldSig) => {
    if (newSig === oldSig) return
    if (settings.pauseAgenda) return

    service.generateEvents()        // generate events for all active students
    service.removeScheduledEvents() // remove events for all paused students
    service.stripUndonePastEvents()
  }, { immediate: true })

  // watch changes in settings
  watch(settingsSignature, (newSet, oldSet) => {
    if (newSet === oldSet) return
    if (settings.pauseAgenda) return

    if (settings.autoFinishEvents) scheduleNextAutoFinish()
    else stopAutoFinish()

    scheduleGenerate()
  })  // , { immediate: true }


  /* --- HOOKS --- */
  const init = () => {
    if (settings.autoFinishEvents) scheduleNextAutoFinish()
  }

  const end = () => {
    stopAutoFinish()
    if (genTimeout)        clearTimeout(genTimeout)
    if (autoFinishTimeout) clearTimeout(autoFinishTimeout)
  }

  return { init, end, scheduleGenerate }
})

/*
// --- USAGE ---
import { onMounted, onBeforeUnmount } from 'vue'
import { useAgendaStore } from '@/stores/agenda.store.js'
const agendaStore = useAgendaStore()

onMounted(() => agendaStore.init())
onBeforeUnmount(() => agendaStore.end())
*/