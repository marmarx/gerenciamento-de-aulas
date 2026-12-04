<script setup>
import inputSelect from '@/components/inputs/input.select.vue'
import inputDate   from '@/components/inputs/input.date.vue'
import inputToggle from '@/components/inputs/input.toggle.vue'

import { shortDateLabel } from '@/helpers/helpers.date'

import { computed } from 'vue'
import { storeToRefs } from 'pinia'

import { toastShow } from '@/modules/toast/toastShow'
import { filterStart, filterEnd } from '@/composables/panorama.dates'

import { useStudents } from '@/stores/students.store'
import { useSettings } from '@/stores/settings.store'
import { useReport } from '@/composables/report'

// STORE INITIATION
const studentStore = useStudents()
const settings = useSettings().settings

// SHARED STATE
const paymentsOnReport = computed(() => settings.paymentsOnReport)
const canceledOnReport = computed(() => settings.canceledOnReport)
const { students, selectedId } = storeToRefs(studentStore)
const { report } = useReport(selectedId, filterStart, filterEnd, paymentsOnReport, canceledOnReport)

const student = await studentStore.getSt(selectedId.value)

// COMPUTED STATE
const reportContent = computed(() => {
  const start = shortDateLabel(filterStart.value)
  const end   = shortDateLabel(filterEnd.value)

  const greet = `<b>Aluno(a)</b>: ${student.student_name}<br/><br/><b>Período</b>: de ${start} à ${end}<br/><br/>`

  return (greet + report.value)
    .replace(/<\/?b>/gi, "*")       // Replace <b> tags with asterisks
    .replace(/<br\s*\/?>/gi, "\n")  // Replace <br> and <br/> with newline
    .replace(/<[^>]+>/g, "")        // Remove any other HTML tags just in case
})

// METHODS
const copyToClipboard = () => {
  navigator.clipboard.writeText(reportContent.value)
    .then(() => toastShow('Copiado!','Relatório adicionado na área de transferência') )
    .catch(err => {
      console.error('Failure to copy to clipboard:', err);
      toastShow('Erro','Erro ao copiar o relatório.');
  })
}

const sendParent = (parent, phone) => {
  const message = `Olá, ${parent},\nSegue o fechamento do pacote de aulas:\n\n${reportContent.value}`
  window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank')
}
</script>

<template>
  <div class="section">
    <h2>Relatório</h2>

    <div class="dateFlex mb0">
      <inputSelect defaultText="Selecione um aluno" ph="Aluno" class="w100" :options="students" label="student_name" value="id_student" v-model="studentStore.selectedId" />
    </div>

    <div class="dateFlex">
      <div class="alwaysHalf">
        <!-- <label>Início:</label> -->
        <inputDate class="dateFilter" ph="Data inicial" v-model="filterStart" />
      </div>
      <div class="alwaysHalf">
        <!-- <label>Fim:</label> -->
        <inputDate class="dateFilter" ph="Data final" v-model="filterEnd" />
      </div>
    </div>

    <div class="dateFlex"> <!-- container -->
      <inputToggle v-model="settings.canceledOnReport">
        <template #title>{{ settings.canceledOnReport ? 'M' : 'Não m' }}ostrar aulas canceladas</template>
        <template #helpText>Aulas canceladas {{ settings.canceledOnReport ? '' : 'não ' }} são exibidas no relatório</template>
      </inputToggle>
      <inputToggle v-model="settings.paymentsOnReport">
        <template #title>{{ settings.paymentsOnReport ? 'M' : 'Não m' }}ostrar pagamentos</template>
        <template #helpText>Pagamentos {{ settings.paymentsOnReport ? '' : 'não ' }} são exibidos nos relatórios</template>
      </inputToggle>
      <hr/>
    </div>

    <div v-html="report" class="report-content" @click="copyToClipboard"></div>

    <div class="flexContainer">
      <button @click="copyToClipboard" :disabled="!selectedId || !filterStart || !filterEnd">Copiar</button>

      <button v-if="student.student_name && student.phone" :disabled="!selectedId || !filterStart || !filterEnd"
        @click="sendParent(student.student_name, student.phone)">
        Enviar para {{ student.student_name }}
      </button>

      <button v-if="student.parent && student.parent_phone" :disabled="!selectedId || !filterStart || !filterEnd"
        @click="sendParent(student.parent, student.parent_phone)">
        Enviar para {{ student.parent }}
      </button>

      <button v-if="student.parent_2 && student.parent_2_phone" :disabled="!selectedId || !filterStart || !filterEnd"
        @click="sendParent(student.parent_2, student.parent_2_phone)">
        Enviar para {{ student.parent_2 }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.report-content, .report-content * { line-height: 2em; -webkit-user-select: all; user-select: all }
</style>