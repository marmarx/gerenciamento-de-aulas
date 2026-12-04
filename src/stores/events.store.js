import { ref, computed, watch, watchEffect } from "vue"
import { defineStore } from "pinia"

import { live } from "@/data/data.live"
import { save } from "@/data/data.save"
import { raw }  from "@/data/data.create"
import { get }  from "@/data/data.get"
import { set }  from "@/data/data.set"
import { del }  from "@/data/data.del"

import { useClockStore } from "@/stores/clock.store"
import { hasContent } from "@/helpers/helpers.utility"

export const useEvents = defineStore('events', () => {
  // STORE INITIATION
  const clockStore = useClockStore()
  
  // LOCAL STATE
  const selectedId = ref('')

  const futureRef = ref(null)
  const future    = computed(() => futureRef.value?.value || {})

  const scheduledRef = live.scheduledEvents()
  const scheduled = computed(() => scheduledRef.value || [])

  // const eventRef = live.event(selectedId.value)
  // const event = computed(() => eventRef.value || {})

  // COMPUTED STATE
  const isLoaded = computed(() => futureRef.value !== null && hasContent(scheduled.value))

  // METHODS
  const newEv = ()   => raw.event()
  const getEv = (id) => get.event(id)
  
  const upEv  = (payload) => save(payload, set.event)
  const upEvs = (payload) => save(payload, set.events)
  
  const delEv  = (id, fn)  => del.event(id, fn)
  const delEvs = (ids) => del.events(ids)
  
  const getLiveEv = (id) => live.event(id)

  const updateFuture = (today) =>  {
    if (!today) return
    futureRef.value = live.futureEvents(today) // live returns a proxy
  }

  // WATCH
  watchEffect(() => updateFuture(clockStore.today))
  // watch(future, (v) => console.log('future updated:', v.length))

  return {
    selectedId,
    future, scheduled, isLoaded,
    getEv, getLiveEv, newEv, upEv, upEvs, delEv, delEvs,
  }
})