import { ref, watch } from "vue"
import { fetchTransactions, monthlyTotal } from "./transactions.service"

export const useTransactions = (studentIdRef, tableName = '') => {
  // LOCAL STATE
  const rawItems = ref([])
  const items = ref({})

  const isLoading = ref(false)
  const hasMore = ref(true)
  const offset = ref(0)
  const limit = 50

  // METHODS
  const loadData = async () => {
    if (!tableName || !hasMore.value || isLoading.value ) return

    isLoading.value = true
    try {
      const { newItems, size } = await fetchTransactions(tableName, studentIdRef.value, offset.value, limit)
      
      rawItems.value.push(...newItems)
      items.value = monthlyTotal(newItems, items.value)
      const itemsLen = Object.values(items.value).reduce((sum, month) => sum + month.items.length, 0)

      offset.value += limit
      hasMore.value = itemsLen < size
    } finally {
      isLoading.value = false
    }
  }

  const resetData = () => {
    items.value = {}
    rawItems.value = []
    offset.value = 0
    hasMore.value = true
  }

  // WATCH
  watch(studentIdRef, (newId, oldId) => {
    if (newId !== oldId) resetData()
    loadData()
  }, { immediate: true })
  
  return { loadData, isLoading, hasMore, items, rawItems }
}

