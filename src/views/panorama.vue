<script setup>
import PanoramaCards  from '@/components/panorama.cards.vue'
import PanoramaTable  from '@/components/panorama.table.vue'
import PanoramaChart  from '@/components/panorama.chart.vue'
import PanoramaToggle from '@/components/panorama.toggle.vue'

import { ref } from 'vue'
import { storeToRefs } from 'pinia'

import { useRouter } from 'vue-router'
const router = useRouter()

import InputDate from '@/components/inputs/input.date.vue'
import { filterStart, filterEnd, startDate, endDate } from '@/composables/panorama.dates'

import { useStudents } from "@/stores/students.store"
const studentStore = useStudents()
const { students } = storeToRefs(studentStore)

import { usePanorama } from '@/composables/panorama'
import { useSettings } from '@/stores/settings.store'
const settings = useSettings().settings
const panorama = usePanorama(students, startDate, endDate, settings.showPausedStudentInPanorama)

const displayChart = ref(0)
</script>

<template>
  <div class="section">
    <h2>Panorama</h2>

    <div class="dateFlex">
      <div class="alwaysHalf">
         <InputDate class="dateFilter" ph="Data inicial" v-model="filterStart" />
      </div>
      <div class="alwaysHalf">
         <InputDate class="dateFilter" ph="Data final" v-model="filterEnd" />
      </div>
    </div>

    <template v-if="filterStart && filterEnd">
      <div class="container">
        <PanoramaCards :panorama="panorama"/>
      </div>
      
      <div class="container data-content">
        <PanoramaToggle v-model="displayChart" :options="['Gráfico', 'Tabela']"/>
        <PanoramaChart :panorama="panorama" v-if="displayChart === 0" />
        <PanoramaTable :panorama="panorama" v-if="displayChart === 1" />
      </div>
    </template>
    <p v-else>Selecione um período acima.</p>
    
    <div class="flexContainer">
      <button @click="router.push('/aulas')">Todas as Aulas</button>
      <button @click="router.push('/pagamentos')">Todos os Pagamentos</button>
    </div>
  </div>
</template>

<style scoped>
h2{margin-bottom: 0}
.mt10{margin-top: 10px}

.data-content {
  position: relative;
  padding: 1em; padding-top: 3em; border-radius: 8px;
  background: var(--white);
  box-shadow: var(--shadow-m);
}
</style>