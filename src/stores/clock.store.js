import { defineStore } from "pinia"
import { ref } from "vue"
import { temporal } from "@/helpers/helpers.temporal"

export const useClockStore = defineStore("clock", () => {
  // LOCAL STATE
  const now   = ref(null)
  const today = ref(null)

  let nowInterval   = null
  let todayTimeout  = null
  let todayInterval = null

  // METHODS
  const updateNow   = () => now  .value = temporal.ms()
  const updateToday = () => today.value = temporal.ms(temporal.dateISO())

  const scheduleNowUpdate = () => {
    nowInterval = setInterval(updateNow, 500) // ticks every 500 miliseconds (0.5 second)
  }
  
  const scheduleTodayUpdate = () => {
    const tomorrow = temporal.add(today.value, { days: 1 })

    const timeUntilMidnight = tomorrow - now.value + 100  // 100 ms buffer

    todayTimeout = setTimeout(() => {
      updateToday()

      // After the first midnight hit, update every 24 hours (86,400,000 ms)
      todayInterval = setInterval(updateToday, 24 * 60 * 60 * 1000)
    }, timeUntilMidnight)
  }

  // INIT and END HOOKS
  const init = () => {
    updateNow()
    updateToday()
    scheduleNowUpdate()
    scheduleTodayUpdate()
  }

  const end = () => {
    if (todayTimeout)  clearTimeout (todayTimeout)
    if (todayInterval) clearInterval(todayInterval)
    if (nowInterval)   clearInterval(nowInterval)
  }

  return { now, today, init, end }
})