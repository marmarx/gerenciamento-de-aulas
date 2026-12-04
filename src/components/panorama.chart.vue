<script setup>
import { toSentenceCase } from '@/helpers/helpers.text';
import { ref, computed } from 'vue'

import { useRouter } from 'vue-router'
import { useStudents } from "@/stores/students.store"
import { useSettings } from '@/stores/settings.store'

const router = useRouter()
const studentStore = useStudents()
const settings = useSettings().settings

const props = defineProps({ panorama: Object })

// LOCAL STATE
const chart = ref(null)
const labels = { scheduled: 'agendada', done: 'finalizada', canceled: 'cancelada', paid: 'paga', unpaid: 'não paga' }

// COMPUTED STATE
const chartData = computed(() => {
  const panorama = Array.from(props.panorama.totalsMap.value.values())
  const filtered = settings.showEmptyStudentInPanorama ? panorama : panorama.filter(s => s.total)

  if (filtered.length === 0) return []

  const { agenda, chargable } = filtered.reduce((acc, i) => ({
    agenda: Math.max(acc.agenda, i.total),
    chargable: Math.max(acc.chargable, i.chargable)
  }), { agenda: 0, chargable: 0 })

  const entry = (v, t) => ({ n: v, p: `${Math.floor(10000 * v / t) / 100}%` })
  
  return filtered.map(i => ({
    id: i.id,
    label: i.name,
    paused: i.paused,
    data: {
      agenda: {
        scheduled: entry(i.scheduled, agenda),
        done:      entry(i.done, agenda),
        canceled:  entry(i.canceled, agenda),
      },
      chargable: {
        paid:   entry(i.paid, chargable),
        unpaid: entry(i.unpaid, chargable),
        chargable: i.chargable,
      }
    }
  }))
})

// METHODS
const barTitle = (name, title, bar) => {
  const s = bar.n > 1 ? 's' :''
  return `${bar.n} aula${s} ${labels[title]}${s} (${name})`
}

const hover   = (title) => Array.from(chart.value.getElementsByClassName(title)).forEach(e => e.classList.add   ('active'))
const unhover = (title) => Array.from(chart.value.getElementsByClassName(title)).forEach(e => e.classList.remove('active'))

const viewReport = id => {
  studentStore.selectedId = id
  router.push('/relatorio')
}
</script>

<template>
  <div v-if="chartData.length" class="bar-wrapper">
    <div class="bar-chart" ref="chart">
      <div v-for="item in chartData" :key="item.id" class="g-row" @click="viewReport(item.id)">
        <div class="g-label" :class="{'g-trans': item.paused}">{{ item.label }}</div>
        <div class="g-tracks">
          <div class="g-track" v-for="(type, key) in item.data" :key="`${item.label}-${key}`">
            <template v-for="(bar, title) in type" :key="`${item.label}-${key}-${title}`">
              <div class="g-bar" v-if="bar.n" :class="title" :style="`--val: ${bar.p}`" :title="barTitle(item.label, title, bar)">{{ bar.n }}</div>
            </template>
          </div>
        </div>
      </div>
    </div>
    <div class="legend-chart">
      <div class="g-legend" :class="title" v-for="(leg, title) in labels" :key="leg" @mouseenter="hover(title)" @mouseleave="unhover(title)">
        <div class="g-box" :class="title"></div>
        <div class="g-txt">{{ toSentenceCase(leg) }}s</div>
      </div>
    </div>
    <p class="tac">Alunos pausados em cinza. Clique em um aluno para ver o relatório.</p>
  </div>

  <div v-else>
    <p class="tac">Sem dados para mostrar.</p>
  </div>
</template>

<style scoped>
.bar-wrapper {
  margin: 2rem 1em 1em; color: var(--black);

  --g-blue: #0284C7;
  --g-purple: #7C3AED;
  --g-orange: #EA580C;
  --g-green: #16A34A;
  --g-red: #DC2626;

  @container style(--theme: dark) {
  --g-blue: #38BDF8;
  --g-purple: #A78BFA;
  --g-orange: #FB923C;
  --g-green: #4ADE80;
  --g-red: #F87171;
  }
}
.bar-chart {
  display: grid; align-items: center;
  grid-template-columns: max-content 1fr;
  row-gap: .75em; column-gap: 1em;
  margin-bottom: 1.5rem;
  --gap: 0.3ch;
}

.g-row {
  display: grid; align-items: center;
  grid-column: span 2;
  grid-template-columns: subgrid;
  cursor: pointer;
}

.g-label { font-weight: bold; text-align: right; max-width: 15ch; }
.g-trans { opacity: 0.7 }

.g-tracks {
  display: flex; flex-direction: column; gap: var(--gap); 
  justify-content: start; align-items: center;
}

.g-track {
  width: 100%;
  /* min-height: 28px; */
  display: flex; flex-direction: row; gap: var(--gap);
  justify-content: start; align-items: center;
}

.g-bar {
  width: 100%; max-width: var(--val);
  display: flex; align-items: center; justify-content: center;
  font-size: 0.8rem; font-weight: 600; 
  color: oklch(from var(--bg) clamp(0, calc((0.7 - l) * 1000), 1) 0 0);
  padding: .5em 0; border-radius: 5px;
  
  transition: max-width .8s, background 500ms;
  --starting-width: var(--val);

  @media (prefers-reduced-motion: no-preference) {
    --starting-width: 0;
  }

  @starting-style {
    max-width: var(--starting-width);
  }

  --alpha: 0.8;
  &:hover, &.active { --alpha: 1 }
}

.legend-chart, .g-legend { display: flex; flex-direction: row; }

.legend-chart { column-gap: 2ch; justify-content: center; flex-wrap: wrap }

.g-legend {
  align-items: center; gap: .5ch; --alpha: 0.5;
  cursor: pointer;
  & .g-box { width: 1ch; aspect-ratio: 1; }
  &:hover { --alpha: 0.7 }
}

.g-bar, .g-box {
  background: alpha(from var(--bg) / var(--alpha, 0.5));

  &.scheduled { --bg: var(--g-blue)   }
  &.done      { --bg: var(--g-purple) }
  &.canceled  { --bg: var(--g-orange) }
  &.paid      { --bg: var(--g-green)  }
  &.unpaid    { --bg: var(--g-red)    }
}

.tac { margin: 1ch auto 2ch }
@media screen and (max-width: 992px) { .tac { font-size: .9em } }
</style>