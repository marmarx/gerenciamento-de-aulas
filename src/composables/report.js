import { ref, watch, computed } from 'vue'
import { temporal } from '@/helpers/helpers.temporal'
import { fetchReportData, writeReport } from './report.service'

export const useReport = (studentIdRef, startDateRef, endDateRef, showPaymentsRef, showCancRef) => {
  // LOCAL STATE
  const isLoading  = ref(false)
  const reportData = ref({})
  const report  = ref('')

  // COMPUTED STATE
  const curEnd  = computed(() => temporal.dateEnd(endDateRef.value))

  // METHODS
  const loadData = async () => {
    if (!studentIdRef.value || !startDateRef.value || !endDateRef.value) return null

    isLoading.value = true
    try {
      reportData.value = await fetchReportData(studentIdRef.value, startDateRef.value, curEnd.value)
    } finally {
      isLoading.value = false
    }
  }

  const tailorReport = () => {
    report.value = (() => {
      if (!studentIdRef.value) return 'Selecione um aluno acima para gerar o relatório.'
      if (!startDateRef.value || !endDateRef.value) return 'Selecione um período acima para gerar o relatório.'
  
      const hasData = reportData.value && Object.keys(reportData.value).length > 0
      if (!hasData) return 'Nenhum dado encontrado.'
  
      return writeReport(reportData.value, showPaymentsRef.value, showCancRef.value)
    })()
  }

  // WATCH
  watch([studentIdRef, startDateRef, endDateRef  ], loadData,     { immediate: true })
  watch([reportData, showPaymentsRef, showCancRef], tailorReport, { immediate: true })

  return { isLoading, report }
}