<script setup>
import inputToggle from '@/components/inputs/input.toggle.vue'
import inputText from '@/components/inputs/input.text.vue'
import inputSelect from '@/components/inputs/input.select.vue'
import inputHelp from '@/components/inputs/input.help.vue'
import inputDate from '@/components/inputs/input.date.vue'
import inputTime from '@/components/inputs/input.time.vue'
import inputNumber from '@/components/inputs/input.number.vue'

import { ref, computed, watch, onMounted } from 'vue'
import { storeToRefs } from 'pinia'

import { isMob } from '@/modules/gesture/gestureControl'
import { toastShow } from '@/modules/toast/toastShow'

import { temporal } from '@/helpers/helpers.temporal'
import { currency } from '@/helpers/helpers.text'
import { formatDuration, formatDur } from '@/helpers/helpers.time'

import { useStudents } from '@/stores/students.store'
import { useEvents } from '@/stores/events.store'
import { useSettings } from '@/stores/settings.store'
import { useRouter } from 'vue-router'

// --- STORE INITIATION ---
const studentStore = useStudents()
const eventStore = useEvents()
const settings = useSettings().settings
const router = useRouter()

// --- CONST ---
const msInMin = 60 * 1000
const isNewEvent = eventStore.selectedId ? false : true

// --- LOCAL STATE ---
const { students } = storeToRefs(studentStore)

const event = ref(null)

event.value = eventStore.selectedId
? await eventStore.getEv(eventStore.selectedId)
: eventStore.newEv()

// --- COMPUTED STATE ---
const isDisabled = computed(() => 
  event.value.duration < 0
  || !event.value.id_student
  || !event.value.epoch
)

const showFinish = computed(() => {
  if (event.value.status === 'canceled')  return false
  if (event.value.status === 'scheduled') return true

  const now = temporal.now()
  if(event.value.epoch > now || event.value.originalEpoch > now) return true

  return false
})

// placeholders
const durationPH = computed(() => {
  const dur = event.value.duration
  return dur
    ? `Duração (${formatDur(dur * 60)})`
    : `Duração (${dur === 0 ? '0 ' : ''}minutos)`
})

const costPH = computed(() => {
  const cost = event.value.cost

  const value = cost ? currency(cost) : currency(0).slice(0, 2)
  const text  = event.value.variableCost ? '/h' : ''

  return `Valor (${value}${text})`
})

const minutesPH = computed(() => {
  const min = event.value.minutesBefore
  const txt = min ? `${formatDur(min * 60)}` : 'minutos'
  return `Notificação (${txt})`
})

// OVERLAP CHECK
import { useEventDefaults } from '@/stores/events.defaults'
const  { overlapReport    } = useEventDefaults(event)
watch(overlapReport, (report) => toastShow('Sobreposição de eventos!', `${report}` ))


// --- COMPUTED INPUTS ---
const epochEnd = computed({
  get() {
    const start = event.value.epoch
    const dur = event.value.duration
    return temporal.add(start, { minutes: dur })
  },
  set(newVal) {
    if (newVal === '') return
    const start = event.value.epoch
    const dur = temporal.elapsed(start, newVal, 'minutes', 'minutes')
    event.value.duration = dur.minutes
  }
})

// --- METHODS ---
const exitView = () => {
  if (router.options.history.state.back) router.back()
  else router.push('/agenda')
}

const saveEv = async () => {
  // set original epoch for comparison
  event.value.originalEpoch = event.value.originalEpoch
    ? event.value.originalEpoch
    : event.value.epoch

  // has the event been rescheduled
  event.value.rescheduled = 
    event.value.originalEpoch &&
    event.value.originalEpoch !== event.value.epoch

  // auto finish
  if (settings.autoFinishEvents) {
    const offset = Number(settings.autoFinishOffset || 30) * 60 * 1000  // min -> miliseconds
    const finishThreshold = event.value.epoch + offset

    if (finishThreshold <= temporal.now()) event.status = 'done'
  }

  await eventStore.upEv(event.value)
  studentStore.updateLists()  // update student's balance
  exitView()
}

const finishEv = () => {
  const status = event.value.status
  if (status === 'canceled') return

  const nowMs = temporal.now()
  const now = Math.floor(nowMs / msInMin) * msInMin

  if (status === 'scheduled') {
    event.value = { ...event.value, epoch: now, status: 'done' }
  }
  else {
    const epoch = event.value.epoch > now
      ? event.value.epoch
      : event.value.originalEpoch

    event.value = { ...event.value, epoch, status: 'scheduled' }
  }

  saveEv()
}

const cancelEv = () => {
  if (event.value.status === 'canceled') {
    event.value.status = 'scheduled'
    event.value.canceledAt = null
  } else {
    event.value.status = 'canceled'
    event.value.canceledAt = temporal.now()
  }

  saveEv()
}

const removeEv = async () => {
  const id = event.value.id_event
  
  // it's safe to exclude events created manually -> default function
  // auto-generated events get marked as 'deleted', but aren't excluded -> avoids duplicates

  if (event.value.added_manually) {
    await eventStore.delEv(id)
    exitView()
  } else {
    await eventStore.delEv(id, () => { event.value.deleted = true })
    saveEv()
  }

  studentStore.updateLists()  // recalculates student balance
}

// HOOKS
onMounted(() => {
  if(studentStore.students.length) return
  
  router.push('/aluno/editar')
  toastShow('Não há alunos!', 'Comece adicionando um aluno :)')
})
</script>

<template>
  <div class="section">
    <h2>{{ isNewEvent ? 'Nova' : 'Editar' }} Aula</h2>

    <div class="container" :class="{'halfContainer': settings.advancedOptions}">
      <div :class="{'half': settings.advancedOptions, 'container': !settings.advancedOptions}">

        <inputSelect id="aluno" defaultText="Selecione um aluno" ph="Aluno" :options="students" label="student_name" value="id_student" v-model="event.id_student" />
        <inputText class="w100" type="text" ph="Disciplina" v-model="event.subject" />

        <div class="flexContainer">
          <inputDate class="half" id="startDate" ph="Início" v-model="event.epoch" :tz="event.timezone" />
          <inputDate class="half" id="endDate"   ph="Fim"    v-model="epochEnd"    :tz="event.timezone" :min="event.epoch" />
          <inputTime class="half" id="startTime" ph="Hora início" v-model="event.epoch" :tz="event.timezone" />
          <inputTime class="half" id="endTime"   ph="Hora fim"    v-model="epochEnd"    :tz="event.timezone" :min="event.epoch"/>
        </div>

        <div class="flexContainer">
          <inputNumber v-model="event.duration" :ph="durationPH" min="0" step="5"  :class="{'half': !settings.advancedOptions , 'w100': settings.advancedOptions}" />
          <inputNumber v-model="event.cost"     :ph="costPH"     min="0" step="0.5" class="half" v-if="!settings.advancedOptions"  />
        </div>

        <inputNumber v-model="event.minutesBefore" :ph="minutesPH" min="0" step="5" max="120" />

        <inputToggle v-model="event.experimental">
          <template #title>Aula experimental</template>
          <template #helpText>Aulas experimentais não tem custo e não são consideradas nos cálculos</template>
        </inputToggle>

        <template v-if="!isMob || !settings.advancedOptions">
          <hr />
          <h4>Observações</h4>
          <div class="form-group">
            <textarea id="obs" placeholder="Observações" v-model="event.obs"></textarea>
          </div>
        </template>
        
      </div>

      <div v-if="settings.advancedOptions" class="half">

        <h4>Política de precificação</h4>
        <p>Afeta apenas esta aula</p>
        <inputToggle v-model="event.variableCost">
          <template #title>Valor {{event.variableCost?'variável':'fixo'}}</template>
          <template #helpText>O valor desta aula {{event.variableCost?'':'in'}}depende da respectiva duração</template>
        </inputToggle>

        <inputHelp id="cost" :ph="`Valor (${currency(0).slice(0,2)}${event.variableCost ? '/h' : ''})`" :numberDefs="{min: 0, step: .5}" v-model.number="event.cost">
          <template #title>Valor da {{ event.variableCost ? 'hora' : 'aula' }}</template>
          <template #helpText>Esta aula custa {{ currency(event.cost) }} {{ event.variableCost ? 'a cada hora' : '(valor fixo)' }}</template>
        </inputHelp>
        
        <hr/>

        <h4>Política de cancelamento</h4>
        <p>Afeta apenas esta aula</p>
        <inputToggle v-model="event.chargeCancelation">
          <template #title>Cancelamento {{ event.chargeCancelation?'cobrado':'gratuito' }}</template>
          <template #helpText>Cancelamento desta aula {{ event.chargeCancelation?'':'não ' }}será cobrado {{ event.chargeCancelation?'conforme baixo':'' }}</template>
        </inputToggle>

        <inputHelp id="freeBefore" :if="event.chargeCancelation" ph="Minutos" :numberDefs="{min: 0, step: .25}" v-model.number="event.freeCancelationBefore">
          <template #title>Período de gratuidade (minutos)</template>
          <template #helpText>O cancelamento desta aula não será cobrado caso ocorra {{ event.freeCancelationBefore ? `com no mínimo ${formatDuration(event.freeCancelationBefore * 60)} de antecedência` : 'até seu horário' }}</template>
        </inputHelp>

        <inputHelp id="cancelFee" :if="event.chargeCancelation" ph="%" :numberDefs="{min: 0, max: 200, step: 5}" v-model.number="event.cancelationFee">
          <template #title>Taxa de cancelamento</template>
          <template #helpText>O cancelamento desta aula {{event.cancelationFee ? `acarreta cobrança de ${event.cancelationFee}% do seu valor` : 'é gratuito'}}</template>
        </inputHelp>

        <template v-if="isMob">
          <hr>
          <h4>Observaçõesaa</h4>
          <div class="form-group">
            <textarea id="obs" placeholder="Observações" v-model="event.obs"></textarea>
          </div>
        </template>
        
      </div>

    </div>

    <div v-if="isNewEvent" class="flexContainer">
      <button @click="saveEv()" :disabled="isDisabled">Salvar</button>
      <button @click="exitView()">Cancelar</button>
    </div>
    <template v-else>
      <div class="flexContainer">
        <button v-if="showFinish" @click="finishEv()">{{ event.status === 'done' ? 'Reagendar' : 'Finalizar Agora'}}</button>
        <button @click="cancelEv()">{{event.status === 'canceled' ? 'Restaurar Aula' : 'Cancelar Aula'}}</button>
        <button @click="removeEv()">Excluir Aula</button>
      </div>
      <div class="flexContainer">
        <button @click="saveEv()" :disabled="isDisabled">Salvar Alterações</button>
        <button @click="exitView()">Cancelar Alterações</button>
      </div>
    </template>
    
  </div>
</template>

<style scoped>
h4 { margin-top: 2em; text-align: center }
hr { margin: 2em 0 }
p { text-align: center; margin-top: -.5em }
.noWeb { display: none }

.flexContainer { display: flex; flex-wrap: wrap; row-gap: 0; column-gap: .5em }

@media screen and (max-width: 992px) { 
  hr { width: 80%; margin: 2em auto }
  .noWeb { display: block; margin-bottom: 0; }
  .noMob{ display: none }

  #startDate { order: 1 }
  #startTime { order: 2 }
  #endDate   { order: 3 }
  #endTime   { order: 4 }
}
</style>