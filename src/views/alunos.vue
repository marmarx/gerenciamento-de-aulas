<script setup>
import cardStudent from '@/components/card.student.vue'
import gridSubgrid from '@/components/grid.subgrid.vue'

import { ref, computed, onMounted } from 'vue'

import { useStudents } from '@/stores/students.store'
const studentStore = useStudents()
studentStore.selectedId = ''

// LOCAL STATE
const filterByName = ref('')

// METHODS
const filterArr = (arr) => arr.filter(s => s.name.toLowerCase().includes(filterByName.value.toLowerCase()))

// COMPUTED STATE
const active = computed(() => filterArr(studentStore.active))
const paused = computed(() => filterArr(studentStore.paused))

onMounted(() => studentStore.updateLists())
</script>

<template>
  <div class="section">
    <div class="card-holder">
      <h2 v-if="!studentStore.paused?.length">Alunos</h2>
      
      <div class="container dateFlex">
        <input type="text" name="listFilter" class="listFilter" placeholder="Filtrar por nome" v-model="filterByName" />
      </div>

      <h2 v-if="studentStore.paused?.length">Alunos Ativos</h2>      
      <gridSubgrid v-if="active?.length" class="container subgrid row" :numChildren="4">
        <card-student class="subgrid-item" v-for="student in active" :key="student.id" :student="student" />
      </gridSubgrid>
      <p v-else class="tac">Nenhum aluno {{ filterByName ? 'encontrado' : 'ativo' }}, <router-link to="/aluno/editar" title="Novo aluno">adicione um</router-link>.</p>
    </div>

    <div v-if="paused?.length" class="card-holder">
      <h2>Alunos Pausados</h2>
        <gridSubgrid v-if="paused?.length" class="container subgrid row" :numChildren="4">
          <card-student class="subgrid-item" v-for="student in paused" :key="student.id" :student="student" />
        </gridSubgrid>
    </div>
  </div>
</template>

<style>
@import "@/components/card.holder.css";
</style>