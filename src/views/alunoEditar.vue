<script setup>
import inputToggle from '@/components/inputs/input.toggle.vue'
import inputText from '@/components/inputs/input.text.vue'
import inputDate from '@/components/inputs/input.date.vue'
import inputHelp from '@/components/inputs/input.help.vue'
import cardSchedule from '@/components/card.schedule.vue'

import { ref, watch, computed } from 'vue'
import { debounce } from '@/helpers/helpers.utility'

import { temporal } from '@/helpers/helpers.temporal'
import { currency } from '@/helpers/helpers.text'
import { formatDuration } from '@/helpers/helpers.time'

import { useSettings } from '@/stores/settings.store'
import { useStudents } from "@/stores/students.store"
import { useEvents } from '@/stores/events.store'
import { useRouter } from 'vue-router'

// STORE INITIATION
const settings = useSettings().settings
const studentStore = useStudents()
const eventStore = useEvents()
const router = useRouter()

// LOCAL STATE
const isNewStudent = studentStore.selectedId ? false : true

const student = ref(null)
student.value = studentStore.selectedId
  ? await studentStore.getSt(studentStore.selectedId)
  : studentStore.newSt()

const isDisabled = computed(() => !student.value.student_name?.trim())

// WEEKLY SCHEDULE
const validSchedule = (item) => item.weekDay || item.timeDay || item.subject

const normalizeSchedule = () => {
  student.value.weekly_schedule = student.value.weekly_schedule.filter(item => validSchedule(item))
  student.value.weekly_schedule.push({ weekDay: null, timeDay: '', subject: '' })
}

const updateSchedule = (i, ev) => student.value.weekly_schedule[i] = ev.target.value

watch(
  () => (student.value?.weekly_schedule || []).map(r => `${r.weekDay ?? ''}|${r.timeDay ?? ''}|${r.subject ?? ''}`).join('||'),
  () => normalizeSchedule(),
  { immediate: true }
)


// update all future events of this particular student -> update only the changed field
const updateKeys = ['cost', 'duration', 'variableCost', 'chargeCancelation', 'freeCancelationBefore', 'cancelationFee', 'minutesBefore']
const changedKeys = new Set()

const updateEvents = async () => {
  if (!student.value?.id_student) return

  const keys = [...changedKeys]
  if (keys.length === 0) return
  
  const studentEvents = await studentStore.getStEvs(student.value.id_student)
  if (studentEvents.length === 0) return

  const now = temporal.now()
  const futureEvents = studentEvents.filter(e => e.epoch >= now)
  
  const updatedValues = {}
  keys.forEach(key => updatedValues[key] = student.value[key] ?? settings[key])

  const updatedEvents = futureEvents.map(ev => ({ ...ev, ...updatedValues }))
  await eventStore.upEvs(updatedEvents)

  changedKeys.clear()
}

watch(
  () => updateKeys.map(key => student.value?.[key]),
  (newVals, oldVals) => {
    if (newVals === oldVals) return

    newVals.forEach((val, idx) => {
      if (val === oldVals[idx]) return
      changedKeys.add(updateKeys[idx])
    })
  },
  { deep: true }
)

// NAVIGATION
const exitView = () => {
  if (router.options.history.state.back) router.back()
  else router.push('/alunos')
}

const save = async () => {
  await studentStore.upSt(student.value)
  if(changedKeys.size) await updateEvents()
  exitView()
}

const del = async () => {
  await studentStore.delSt(student.value.id_student)
  router.push('/alunos')
}
</script>

<template>
  <div class="section">
    <h2>{{ isNewStudent ? 'Novo' : 'Editar' }} Aluno</h2>

    <div class="halfContainer">
      <div class="half">
        <h4 class="noMob">Detalhes do Aluno</h4>
        <inputText id="name"   type="text"  ph="Nome do aluno"       v-model="student.student_name" />
        <inputText id="tel"    type="tel"   ph="Telefone"            v-model="student.student_phone" />
        <inputDate id="dob"                 ph="Data de nascimento"  v-model="student.dob" :tz="student.timezone" />
        <inputText id="school" type="text"  ph="Escola"              v-model="student.school" />
        <inputText id="year"   type="text"  ph="Série"               v-model="student.year" />
        <hr/>
        <h4>Horários das aulas</h4>
        <div class="scheduleHolder">
          <cardSchedule v-for="(schedule, j) in student.weekly_schedule" :key="j" :schedule="schedule" :index="j" @update:schedule="updateSchedule(j)"/>
        </div>

        <hr/>
        <h4>Local das aulas</h4>
        <inputText id="address" type="text"  ph="Endereço"       v-model="student.address" />
        <inputText id="meeting" type="text"  ph="Vídeo chamada"  v-model="student.meeting" />
        <hr/>

        <h4>Responsáveis</h4>
        <inputText id="parent1" type="text"  ph="Nome"       v-model="student.parent" />
        <inputText id="p1phone" type="tel"   ph="Telefone"   v-model="student.parent_phone" />
        <inputText id="parent2" type="text"  ph="Nome"       v-model="student.parent_2" />
        <inputText id="p2phone" type="tel"   ph="Telefone"   v-model="student.parent_2_phone" />
        <hr/>

        <h4>Contrato</h4>
        <div class="inputFlex">
          <inputDate ph="Início" v-model="student.start_date" :tz="student.timezone" />
          <inputDate ph="Fim"    v-model="student.end_date"   :tz="student.timezone" />
        </div>

        <hr class="noWeb"/>
      </div>

      <div class="half">

        <h4>Política de precificação</h4>
        <p>Afeta todas as aulas futuras deste aluno</p>
        <inputToggle v-model="student.variableCost">
          <template #title>Valor {{student.variableCost?'variável':'fixo'}}</template>
          <template #helpText>O valor das aulas deste aluno {{student.variableCost?'':'in'}}depende da respectiva duração</template>
        </inputToggle>

        <inputHelp id="cost" :ph="`Valor (${currency(0).slice(0,2)}${student.variableCost ? '/h' : ''})`" :numberDefs="{min: 0, step: .5}" v-model.number="student.cost">
          <template #title>Valor padrão da {{ student.variableCost ? 'hora' : 'aula' }}</template>
          <template #helpText>As aulas deste aluno custam {{ currency(student.cost) }} por {{ student.variableCost ? 'hora' : 'aula' }}</template>
        </inputHelp>

        <inputHelp id="duration" ph="Minutos" :numberDefs="{min: 0, step: 5}" v-model.number="student.duration">
          <template #title>Duração padrão (minutos)</template>
          <template #helpText>As aulas deste aluno tem por padrão {{ formatDuration(student.duration * 60) }} de duração</template>
        </inputHelp>

        <hr/>

        <h4>Política de cancelamento</h4>
        <p>Afeta todas as aulas futuras deste aluno</p>
        <inputToggle v-model="student.chargeCancelation">
          <template #title>Cancelamento {{ student.chargeCancelation?'cobrado':'gratuito' }}</template>
          <template #helpText>Cancelamentos deste aluno {{ student.chargeCancelation?'':'não ' }}são cobrados {{ student.chargeCancelation?'conforme baixo':'' }}</template>
        </inputToggle>

        <inputHelp id="freeBefore" :if="student.chargeCancelation" ph="Minutos" :numberDefs="{min: 0, step: 5}" v-model.number="student.freeCancelationBefore">
          <template #title>Período de gratuidade (minutos)</template>
          <template #helpText>Não serão cobrados cancelamentos que ocorram {{ student.freeCancelationBefore ? `com no mínimo ${formatDuration(student.freeCancelationBefore * 60)} de antecedência` : 'até o horário da aula' }}</template>
        </inputHelp>

        <inputHelp id="cancelFee" :if="student.chargeCancelation" ph="%" :numberDefs="{min: 0, max: 200, step: 5}" v-model.number="student.cancelationFee">
          <template #title>Taxa de cancelamento</template>
          <template #helpText>Cancelamentos {{student.cancelationFee ? `acarretam a cobrança de ${student.cancelationFee}% do valor da aula` : 'são gratuitos'}}</template>
        </inputHelp>

        <hr/>

        <h4>Notificação</h4>
        <p>Afeta todas as aulas futuras deste aluno</p>
        <inputHelp id="minutesBefore" ph="Minutos" :numberDefs="{min: 0, max: 120, step: 5}" v-model.number="student.minutesBefore">
          <template #title>Período de notificações</template>
          <template #helpText>Notificações serão enviadas {{ formatDuration(student.minutesBefore * 60) }} antes de cada aula deste aluno</template>
        </inputHelp>

        <hr/>

        <h4>Observações</h4>
        <div class="form-group">
          <textarea id="obs" placeholder="Observações" v-model="student.obs"></textarea>
        </div>
        
      </div>
    </div>

    <div class="flexContainer">
      <button @click="save()" :disabled="isDisabled">Salvar</button>
      <button @click="exitView()">Cancelar</button>
      <button v-if="!isNewStudent" @click="del()">Apagar</button>
    </div>

  </div>
</template>

<style scoped>
h4 { font-size: 1.2em; margin-top: 2em; text-align: center }
hr{ margin: 2em 0 }
.inputFlex { width: 100%; display: flex; flex-wrap: nowrap; gap: 10px}
.inputFlex .form-group { width: 100% }
.noWeb { display: none }
p{text-align: center; margin-top: -.5em}

@media screen and (max-width: 992px) { 
  /* hr{ display: none } */
  hr { width: 80%; margin: 2em auto }
  .noWeb { display: block; margin-bottom: 0; }
  .noMob{ display: none }
}
.scheduleHolder { gap: .5em; display: flex; flex-direction: column; }
</style>