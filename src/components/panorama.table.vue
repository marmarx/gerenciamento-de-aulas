<script setup>
import { ref, computed } from 'vue'
import { isMob } from '@/modules/gesture/gestureControl'

import { useRouter } from 'vue-router'
import { useStudents } from "@/stores/students.store"
import { useSettings } from '@/stores/settings.store'

const router = useRouter()
const studentStore = useStudents()
const settings = useSettings().settings

// LOCAL STATE
const props = defineProps({ panorama: Object })

const tableColumns = [
  { key: 'name',       label: 'Aluno',        shLabel: 'Aluno' },
  { key: 'scheduled',  label: 'Agendadas',    shLabel: 'Ag'    },
  { key: 'canceled',   label: 'Canceladas',   shLabel: 'Ca'    },
  { key: 'done',       label: 'Finalizadas',  shLabel: 'Fi'    },
  { key: 'chargable',  label: 'Faturadas',    shLabel: 'Fa',    hide: true },
  { key: 'paid',       label: 'Pagas',        shLabel: 'Pg'    },
]

const sortKey = ref('name')
const sortReverse = ref(false)

// METHODS
const sortBy = (key) => {
  if (sortKey.value === key) sortReverse.value = !sortReverse.value
  else {
    sortKey.value = key
    sortReverse.value = false
  }
}

const parseNumeric = (val) => {
  if (typeof val === 'number') return val
  if (!val) return 0
  if (val === '<0') return -0.5
  if (/^\d+\+$/.test(val)) return parseInt(val) + 0.5 // handle "3+", "4+", etc.
  // fallback: try parsing normally
  const num = parseFloat(val)
  return isNaN(num) ? 0 : num
}

const viewReport = id => {
  studentStore.selectedId = id
  router.push('/relatorio')
}

// COMPUTED STATE
const panoramaSorted = computed(() => {
  const panorama = Array.from(props.panorama.totalsMap.value.values())
  const filtered = settings.showEmptyStudentInPanorama ? panorama : panorama.filter(s => s.total)

  if (filtered.length === 0) return []

  const sorted = filtered.sort((a, b) => {
    if (sortKey.value === 'name') return a.name.toLowerCase().localeCompare(b.name.toLowerCase())
    return parseNumeric(a[sortKey.value]) - parseNumeric(b[sortKey.value])
  })
  return sortReverse.value ? sorted.reverse() : sorted
})
</script>

<template>
  <div v-if="panoramaSorted.length">
    <table>
      <thead>
        <tr>
          <th v-for="col in tableColumns" :key="col.key" @click="sortBy(col.key)">
            <span v-if="isMob">{{ col.shLabel }}</span>
            <span v-else>{{ col.label }}</span>
            <span v-if="sortKey === col.key">{{ sortReverse ? '▲' : '▼' }}</span>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in panoramaSorted" :key="item.id" @click="viewReport(item.id)">
          <td v-for="col in tableColumns" :key="`${item.id}_${col.key}`">
            {{ item[col.key] }}
          </td>
        </tr>
      </tbody>
    </table>
    <p class="tac"><span v-if="isMob">Legenda: Ag - agendadas, Ca - canceladas, Fi - finalizadas, Fa - faturadas, Pg - pagas<br/></span>Clique em um aluno para ver o relatório. Clique no cabeçalho para organizar.</p>
  </div>

  <div v-else>
    <p class="tac">Sem dados para mostrar.</p>
  </div>
</template>


<style scoped>
table {
  table-layout: fixed;
  margin: 2rem 0;
  
  opacity: 1;
  transition: opacity 0.8s;
  
  --starting-opacity: 1;
  @media (prefers-reduced-motion: no-preference) {
    --starting-opacity: 0;
  }
  @starting-style { opacity: var(--starting-opacity) }
}

th:first-child, td:first-child { width: 30% }
tr{ cursor: pointer }

.tac { margin: 1ch auto 2ch }
@media screen and (max-width: 992px) { .tac { font-size: .9em } }

.data-content {
  padding: 1em; border-radius: 8px;
  background: var(--white);
  box-shadow: var(--shadow-m);
}
</style>