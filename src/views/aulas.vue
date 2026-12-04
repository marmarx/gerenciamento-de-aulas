<script setup>
import LazyLoading from '@/components/lazy.loading.vue'

import { ref, computed } from 'vue'
import { isMob } from '@/modules/gesture/gestureControl'
import { eventValue } from '@/stores/events.helpers'

import { temporal } from '@/helpers/helpers.temporal'
import { currency, toSentenceCase } from '@/helpers/helpers.text'
import { shortDateLabel, dateLabel } from '@/helpers/helpers.date'
import { shortWeekday, weekLabel } from '@/helpers/helpers.week'
import { formatDuration, timeISO, horaBR } from '@/helpers/helpers.time'

import { useRouter } from 'vue-router'
import { useStudents } from "@/stores/students.store"
import { useEvents } from '@/stores/events.store'

import { useTransactions } from '@/composables/transactions'

// STORE INITIATION
const router = useRouter()
const studentStore = useStudents()
const eventStore = useEvents()

// LOCAL STATE
const sortKey = ref('date')
const sortReverse = ref(true)
const selectedStudent = ref('')
const status = { 'scheduled': 'Agendada', 'done': 'Finalizada', 'canceled': 'Cancelada' }

// SHARED STATE
const transactions = useTransactions(selectedStudent, 'events')

// COMPUTED STATE
const sortedEvents = computed(() => {
  const sorted = [...transactions.rawItems.value]
    .filter(t => !t.deleted)
    .sort((a, b) => {
      if (sortKey.value === 'student_name') {
        const aName = studentStore.getStName(a.id_student).toLowerCase()
        const bName = studentStore.getStName(b.id_student).toLowerCase()
        return aName.localeCompare(bName)
      }
      
      if (sortKey.value === 'status')
        return a.status.localeCompare(b.status)
    
      if (sortKey.value === 'duration' || sortKey.value === 'cost' || sortKey.value === 'value')
        return a[sortKey.value] - b[sortKey.value]

      if (sortKey.value === 'day')
        return temporal.dateISO(a.epoch).localeCompare(temporal.dateISO(b.epoch))

      if (sortKey.value === 'time')
        return temporal.timeISO(a.epoch).localeCompare(temporal.timeISO(b.epoch))

      return a.epoch - b.epoch
    })
  return sortReverse.value ? sorted.reverse() : sorted
})

// METHODS
const sortBy = (key) => {
  if (sortKey.value === key) sortReverse.value = !sortReverse.value
  else {
    sortKey.value = key
    sortReverse.value = false
  }
}

const editEvent = (id) => {
  eventStore.selectedId = id
  router.push('/aula')
}
</script>

<template>
  <div class="section">
    <h2>Todas as Aulas</h2>
    <div class="container">
      <select name="aluno" v-model="selectedStudent" required>
        <option value="" selected>Todos os alunos</option>
        <option v-for="student in studentStore.students" :key="student.id_student" :value="student.id_student">{{student.student_name}}</option>
      </select>
    </div>
   
    <LazyLoading @load="transactions.loadData()">
      <div v-if="isMob" class="mobList">

        <div v-for="(group, key) in transactions.items.value" :key="key">
          <div class="exHead">
            <p class="exMonth">{{ toSentenceCase(group.label) }}</p>
            <p class="exSubtotal">{{ currency(-group.total) }}</p>
          </div>

          <div v-for="event in group.items" :key="event.id" class="exItem lazyload" :style="{ '--height': '94px' }" @click="editEvent(event.id)">
            <div class="exRow">
              <div class="icon-wrapper">
                <div v-if="event.status === 'scheduled'" class="icon icon-event" :style="{'--today-day': `'${temporal.day(event.epoch)}'`}"></div>
                <div v-else-if="event.status === 'canceled'" class="icon icon-canceled"></div>
                <div v-else-if="event.status === 'done'" class="icon icon-done"></div>
              </div>
              <div class="exCol">
                <div class="exTitle">{{ studentStore.getStName(event.id_student) }}</div>
                <div class="exText">{{ weekLabel(event.epoch) }}, {{ dateLabel(event.epoch) }}  •  {{ horaBR(timeISO(event.epoch)) }}</div>
                <div class="exText">{{ event.experimental ? 'Experimental' : currency(event.cost) }}  •  {{ formatDuration(event.duration * 60) }}</div> 
              </div>
              <div class="exTotal">
                {{ currency(-event.total) }}
              </div>
            </div>
          </div>
        </div>

        <br/>
        <p class="tac">Clique em uma aula para editar.</p>
      </div>

      <div v-else class="container">
        <table>
          <thead><tr>
            <th             @click="sortBy('student_name')">Aluno   <span v-if="sortKey === 'student_name'">{{ sortReverse ? '▲' : '▼' }}</span></th>
            <th             @click="sortBy('date')">        Data    <span v-if="sortKey === 'date'">        {{ sortReverse ? '▲' : '▼' }}</span></th>
            <th class="web" @click="sortBy('day')">         Dia     <span v-if="sortKey === 'day'">         {{ sortReverse ? '▲' : '▼' }}</span></th>
            <th class="web" @click="sortBy('time')">        Hora    <span v-if="sortKey === 'time'">        {{ sortReverse ? '▲' : '▼' }}</span></th>
            <!-- <th class="web" @click="sortBy('cost')">        R$/h    <span v-if="sortKey === 'cost'">        {{ sortReverse ? '▲' : '▼' }}</span></th> -->
            <th class="web" @click="sortBy('duration')">    Duração <span v-if="sortKey === 'duration'">    {{ sortReverse ? '▲' : '▼' }}</span></th>
            <th             @click="sortBy('value')">       Valor   <span v-if="sortKey === 'value'">       {{ sortReverse ? '▲' : '▼' }}</span></th>
            <th             @click="sortBy('status')">      Status  <span v-if="sortKey === 'status'">      {{ sortReverse ? '▲' : '▼' }}</span></th>
          </tr></thead>
          <tbody>
            <tr v-for="event in sortedEvents" class="lazyload" :style="{ '--height': '45px' }" :key="event.id_event" @click="editEvent(event.id_event)">
              <td>{{ studentStore.getStName(event.id_student) }}</td>
              <td>{{ shortDateLabel(event.epoch) }}</td>
              <td class="web">{{ shortWeekday(event.epoch) }}</td>
              <td class="web">{{ temporal.timeISO(event.epoch) }}</td>
              <!-- <td class="web">{{ event.experimental ? 'Experimental' : currency(event.cost) }}</td> -->
              <td class="web">{{ formatDuration(event.duration * 60) }}</td>
              <td>{{ currency(eventValue(event)) }}</td>
              <td>{{ status[event.status] }}</td>
            </tr>
          </tbody>
        </table>
        <br/>
        <p class="tac">Clique em uma aula para editar. Clique no cabeçalho para organizar.</p>
      </div>
    </LazyLoading>

  </div>
</template>

<style scoped>
@import "@/assets/list.css";
</style>