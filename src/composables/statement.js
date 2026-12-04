import { ref, watch } from 'vue'
import { fetchStudentStatement } from './statement.service'

export const useStatement = (studentIdRef) => {
  // LOCAL STATE
  const isLoading = ref(false)
  const statement = ref()

  // METHODS
  const loadData = async () => {
    if (!studentIdRef.value) return

    isLoading.value = true
    try {
      const items = await fetchStudentStatement(studentIdRef.value)
      statement.value = items
    } finally {
      isLoading.value = false
    }
  }

  // WATCH
  watch(studentIdRef, loadData, { immediate: true })

  return { statement, isLoading }
}