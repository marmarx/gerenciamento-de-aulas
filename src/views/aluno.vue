<script setup>
import alink from '@/components/alink.vue'
import { ref, onMounted, computed, onUnmounted } from 'vue'

import { shortDateLabel, calcAge } from '@/helpers/helpers.date'
import { findWeekday } from '@/helpers/helpers.week'
import { horaBR, formatDuration } from '@/helpers/helpers.time'
import { currency, whatsappLink, mapsLink } from '@/helpers/helpers.text'

import { useStudents } from '@/stores/students.store'
const studentStore = useStudents()

import { useRouter } from 'vue-router'
import { temporal } from '@/helpers/helpers.temporal'
const router = useRouter()

import { useClockStore } from '@/stores/clock.store'

// LOCAL STATE
const student = ref(null)
student.value = await studentStore.getStudentTotals(studentStore.selectedId)

// METHODS
const formatSchedules = (schedules) => (schedules || [])
  .filter(e => e.weekDay && e.timeDay)
  .map(e => `${findWeekday(e.weekDay, false).label} ${horaBR(e.timeDay)}`).join('  •  ')

const cancelPolicy = (s) => {
  if(!s.chargeCancelation || !s.cancelationFee) return 'gratuito'
  return `gratuito até ${formatDuration(s.freeCancelationBefore * 60)} antes do horário da aula, após é cobrado ${s.cancelationFee}% do valor`
}

// COMPUTED STATE
const balance = computed(() => {
  if(!student.value) return 0
  return student.value.totals.paymentSum - student.value.totals.amountOwn
})

const totalHours = computed(() => {
  if(!student.value) return ''

  const hours = student.value.totals.hours
  if(!hours) return ''

  return ` (${formatDuration(hours*60)})`
})

// METHODS
const pauseStudent = async () => {
  student.value.paused = !student.value.paused
  await studentStore.upSt(student.value)
}

// HOOK
onMounted(() => {
  if (!studentStore.selectedId) router.push('/alunos')
})

onUnmounted(() => studentStore.selectedId = '')
</script>

<template>
  <div v-if="student" class="section">
    <h2>Detalhes do Aluno</h2>
    <div class="halfContainer">

      <div class="half">

        <p><b>Nome:</b> {{ student.student_name }}</p>
        <p><b>Status:</b> <span class="status" :class="{ paused: student.paused }">{{ student.paused ? 'Pausado' : 'Ativo' }}</span></p>
        <p v-if="student.student_phone">
          <b>Telefone:</b> <alink :title="`Abrir whatsapp de ${student.student_name}`" :href="whatsappLink(student.student_phone)">{{ student.student_phone }}</alink>
        </p>
        <p v-if="student.dob"><b>Data de nascimento:</b> {{ shortDateLabel(student.dob) }}</p>
        <p v-if="student.dob"><b>Idade:</b> {{ calcAge(student.dob) }}</p>
        <p v-if="student.school"><b>Escola:</b> {{ student.school }}</p>
        <p v-if="student.year"><b>Série:</b> {{ student.year }}</p>
        <hr/>

        <div v-if="student.school || student.year">
          <p v-if="student.parent"><b>Responsável:</b> {{ student.parent }}</p>
          <p v-if="student.parent_phone">
            <b>Telefone:</b> <alink :title="`Abrir whatsapp de ${student.parent}`" :href="whatsappLink(student.parent_phone)">{{ student.parent_phone }}</alink>
          </p>
          <p v-if="student.parent_2"><b>Responsável:</b> {{student.parent_2}}</p>
          <p v-if="student.parent_2_phone">
            <b>Telefone:</b> <alink :title="`Abrir whatsapp de ${student.parent_2}`" :href="whatsappLink(student.parent_2_phone)">{{ student.parent_2_phone }}</alink>
          </p>
          <hr/>
        </div>

        <div v-if="student.address || student.meeting || student.school || student.year">
          <p v-if="student.address">
            <b>Endereço:</b> <alink title="Navegar para endereço" :href="mapsLink(student.address)">{{ student.address }}</alink>
          </p>
          <p v-if="student.meeting">
            <b>Aula virtual:</b> <alink title="Abrir vídeo chamada" :href="student.meeting">Vídeo chamada</alink>
          </p>
          <p v-if="student.start_date"><b>Início contrato:</b> {{ shortDateLabel(student.start_date, null, true) }}</p> 
          <p v-if="student.end_date"><b>Fim contrato:</b> {{ shortDateLabel(student.end_date, null, true) }}</p>
          <hr class="mob" />
        </div>

      </div>

      <div id="student-statement" class="half">
        <p v-if="student.weekly_schedule"><b>Horários:</b> {{ formatSchedules(student.weekly_schedule) }}</p>
        <p><b>{{student.variableCost ? 'Valor da hora aula' : 'Valor fixo por aula'}}:</b> {{ currency(student?.cost || 0) }}</p>
        <p v-if="student.duration"><b>Duração padrão:</b> {{ formatDuration(student.duration * 60) }}</p>
        <p><b>Política de cancelamento:</b> {{ cancelPolicy(student) }}</p>

        <hr/>
        <p><b>Agendamentos:</b> {{ student.totals.scheduled }} aula{{ student.totals.scheduled > 1 ? 's' : '' }}</p>
        <p><b>Aulas dadas:</b> {{ student.totals.done }} aula{{ student.totals.done > 1 ? 's' : '' }}<span v-if="student.totals.hours">{{ totalHours }}</span></p>
        <p><b>Cancelamentos:</b> {{ student.totals.canceled }} aula{{ student.totals.canceled > 1 ? 's' : '' }}</p>
        
        <hr/>
        <p><b>Faturamento:</b> {{ currency(student.totals.amountOwn) }}</p>
        <p><b>Pagamento:</b> {{ currency(student.totals.paymentSum) }}</p>
        <p><b>Saldo:</b> <span class="status" :class="{ paused: balance < 0 }" style="font-weight: bold">{{ currency(balance) }}</span></p>
               
        <div v-if="student.obs">
          <hr/>
          <p><b>Observações:</b> {{ student.obs }}</p>
        </div>
      </div>
    </div>
    <div class="flexContainer">
      <button @click="pauseStudent()">{{ student.paused ? 'Reativar' : 'Pausar' }}</button>
      <button @click="router.push('/aluno/editar')">Editar</button>
      <button @click="router.push('/extrato')">Extrato</button>
      <button @click="router.push('/relatorio')">Relatório</button>
      <button @click="router.push('/alunos')">Voltar</button>
    </div>
  </div>
  <div v-else class="section">Aluno não encontrado.</div>
</template>

<style>
.status{color: var(--green); font-weight: bold}
.paused{color: var(--red)}
hr{width:100%; margin: 0}
</style>