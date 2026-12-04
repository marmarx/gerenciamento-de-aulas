<script setup>
import cardEvent from '@/components/card.event.vue'
import gridSubgrid from '@/components/grid.subgrid.vue'

import { computed } from 'vue'
import { temporal } from '@/helpers/helpers.temporal'
import { filterRange } from '@/helpers/helpers.date'

import { useStudents } from '@/stores/students.store'
const studentStore = useStudents()

import { useEvents } from '@/stores/events.store'
const eventStore = useEvents()

import { useSettings } from '@/stores/settings.store'
const settings = useSettings().settings

import { useClockStore } from '@/stores/clock.store'
const clockStore = useClockStore()

// LOCAL STATE
const nextDaysTitle = computed(() => (settings.numberOfDays === 1 ? 'Amanhã' : `Próximos ${settings.numberOfDays} dias`))

// COMPUTED STATE
const today    = computed(() => temporal.dateISO(clockStore.today))
const tomorrow = computed(() => temporal.add(today.value, { days: 1 }))
const lastDate = computed(() => temporal.add(today.value, { days: settings.numberOfDays || 0 }))

const eventsToday    = computed(() => eventStore.future.filter(e => temporal.dateISO(e.epoch) === today.value))  // events happening today
const eventsNextDays = computed(() => filterRange(eventStore.future || [], tomorrow.value, lastDate.value))  // events happening in-between tomorrow and numberOfDays shown in agenda

// METHODS
const newStudent = () => studentStore.selectedId = ''
const newEvent   = () => eventStore  .selectedId = ''
</script>

<template>
  <div class="section">

    <template v-if="studentStore.students.length === 0">
      <div class="card-holder container">
        <h2>Agenda</h2>
        <p class="tac">Nenhum aluno ainda, inicie <router-link to="/aluno/editar" title="Novo aluno" @click="newStudent">adicionando um</router-link> para agendar aulas.</p>
      </div>
    </template>

    <template v-else-if="eventStore.future.length === 0">
      <div class="card-holder container">
        <h2>Agenda</h2>
        <p class="tac">Nenhuma aula agendada, <router-link to="/aula" title="Novo aluno" @click="newEvent">adicione uma</router-link> manualmente ou indique horário semanal dos alunos para criar os agendamentos automaticamente.</p>
      </div>
    </template>

    <template v-else>
      <div class="card-holder">
        <h2>Hoje</h2>

        <gridSubgrid v-if="eventsToday.length" class="container subgrid row" :numChildren="3">
          <card-event class="subgrid-item" v-for="event in eventsToday" :key="event.id_event" :id="event.id_event" :isToday="true" />
        </gridSubgrid>
        <p class="tac" v-else>Nenhuma aula para hoje :)</p>

      </div>
        
      <div class="card-holder" v-if="eventsNextDays.length">
        <h2>{{ nextDaysTitle }}</h2>

        <gridSubgrid class="container subgrid row" :numChildren="3">
          <card-event class="subgrid-item" v-for="event in eventsNextDays" :key="event.id_event" :id="event.id_event" />
        </gridSubgrid>

      </div>
    </template>

  </div>
</template>

<style>
@import "@/components/card.holder.css";
</style>