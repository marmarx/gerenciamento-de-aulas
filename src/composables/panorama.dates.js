import { ref, watch, computed } from 'vue'
import { temporal } from '@/helpers/helpers.temporal'
import { isValidDate } from '@/helpers/helpers.date'

// previous month by default
let updating = false
const previousMonth = false

const year  = temporal.year()
const month = temporal.month() - Number(previousMonth)
const { start, end } = temporal.monthStartEnd({ year, month })

const filterStart = ref(start) // temporal.plainDateFrom({ year, month: month, day: 1  }).toString()
const filterEnd   = ref(end)   // temporal.plainDateFrom({ year, month: month, day: 32 }).toString()

watch([filterStart, filterEnd], ([newStart, newEnd], [oldStart, oldEnd]) => {
  if (updating) return
  if (!newStart || !newEnd) return

  if (!isValidDate(newStart) || !isValidDate(newEnd)) return
  if (start <= end) return

  updating = true
         if (newStart !== oldStart) filterEnd.value   = start  // start was changed → adjust end
    else if (newEnd   !== oldEnd)   filterStart.value = end    //   end was changed → adjust start
  setTimeout(() => updating = false, 50)
})

const startDate = computed(() => isValidDate(filterStart.value) ? filterStart.value : "2025-01-01")
const endDate   = computed(() => isValidDate(filterEnd.value)   ? filterEnd.value   : "2125-01-01")

export {
  filterStart, filterEnd,
  startDate, endDate,
}