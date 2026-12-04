import { ref, watch, computed } from 'vue'
import { calculatePeriodTotals, calculatePreviousRevenue } from '@/composables/panorama.service'

import { temporal } from '@/helpers/helpers.temporal'

export const usePanorama = (studentsRef, startDateRef, endDateRef, showPaused) => {
  // LOCAL STATE
  const isLoading    = ref(false)
  const totalsMap    = ref(new Map())
  const totalRevenue = ref(0)
  const grandTotal   = ref({})
  const prevRevenue  = ref(0)
  const mostStudents = ref({})

  // COMPUTED STATE
  const curEnd  = computed(() => temporal.dateEnd(endDateRef.value))
  const prevEnd = computed(() => {
    const prev = temporal.add(startDateRef.value, { days: -1 })
    const end = temporal.dateEnd(prev)
    return end
  })

  const prevStart = computed(() => {
    const diff = temporal.elapsed(startDateRef.value, endDateRef.value, 'days', 'days').days + 1
    return temporal.ms(temporal.add(startDateRef.value, { days: -diff }))
  })

  // METHODS
  const loadData = async () => {
    if (!startDateRef.value || !endDateRef.value) return

    isLoading.value = true
    try {
      const [totalsRes, prevRevRes] = await Promise.all([
        calculatePeriodTotals(studentsRef.value, startDateRef.value, curEnd.value, showPaused),
        calculatePreviousRevenue(prevStart.value, prevEnd.value)
      ])

      totalsMap   .value = totalsRes.map
      mostStudents.value = totalsRes.mostStudents
      grandTotal  .value = totalsRes.grandtotal
      totalRevenue.value = totalsRes.totalRevenue
      prevRevenue .value = prevRevRes
    } finally {
      isLoading.value = false
    }
  }

  // WATCH
  watch([startDateRef, endDateRef, studentsRef], loadData, { immediate: true })

  return {
    isLoading,
    totalsMap, mostStudents, grandTotal,
    totalRevenue, prevRevenue, 
  }
}