<script setup>
import { computed } from 'vue'
import { currency } from '@/helpers/helpers.text'

import { useSettings } from '@/stores/settings.store'
const settings = useSettings().settings

// LOCAL STATE
const props = defineProps({ panorama: Object })
const panorama = props.panorama

//## Card 0 - Students - most reliable, most canceled and most outstanding ##
const mostFreqStudent = computed(() => panorama.mostStudents.value?.frequent || 'ninguém')
const mostSkipStudent = computed(() => panorama.mostStudents.value?.cancels  || 'ninguém')
const mostDebtStudent = computed(() => panorama.mostStudents.value?.debt     || 'ninguém')

//## Card 1 - Agenda: scheduled, re-scheduled, canceled and done appointments ##
const plannedEvents     = computed(() => panorama.grandTotal.value?.scheduled   || 0)
const rescheduledEvents = computed(() => panorama.grandTotal.value?.rescheduled || 0)
const canceledEvents    = computed(() => panorama.grandTotal.value?.canceled    || 0)
const completedEvents   = computed(() => panorama.grandTotal.value?.done        || 0)

//## Card 2 - Lessons: chargable, chargable and paid, chargable but unpaid ##
const chargable        = computed(() => panorama.grandTotal.value?.chargable || 0)
const chargableAndPaid = computed(() => panorama.grandTotal.value?.paid      || 0)
const chargableUnpaid  = computed(() => chargable.value - chargableAndPaid.value)

//## Card 3 - Totals: revenue (vs previous month), earned, outstanding balance
const totalRevenue     = computed(() => panorama.grandTotal.value?.revenue    || 0)
const totalEarned      = computed(() => panorama.grandTotal.value?.paymentSum || 0)
const totalOutstanding = computed(() => panorama.grandTotal.value?.balance    || 0)

const revenueGrowth = computed(() => {
  const prevRev = panorama.prevRevenue?.value || 0

  const growth = Math.round( 100 * 100 * (totalRevenue.value - prevRev) / prevRev ) / 100
  if (growth === Infinity || growth === -Infinity) return null
  if (!growth) return null

  const percentage = `(${growth > 0 ? '+' : ''}${growth.toLocaleString(settings.lang)}%)`
  const style = growth > 0 ? 'up' : 'down'
  return { percentage, style }
})
</script>

<template>
  <div class="grid">

    <div class="indicard">
      <h3>Aluno</h3>
      <p v-if="mostFreqStudent">Assíduo: {{ mostFreqStudent }}</p>
      <p v-if="mostSkipStudent">Ausente: {{ mostSkipStudent }}</p>
      <p v-if="mostDebtStudent && totalOutstanding">Devedor: {{ mostDebtStudent }}</p>
      <p v-if="!mostFreqStudent && !mostSkipStudent && !mostDebtStudent">Nenhum insight</p>
    </div>

    <div class="indicard">
      <h3>Aulas</h3>
      <p>Agendadas: {{ plannedEvents }}</p>
      <!-- <p>Remarcadas: {{ rescheduledEvents }}</p> -->
      <p>Canceladas: {{ canceledEvents }}</p>
      <p>Finalizadas: {{ completedEvents }}</p>
    </div>

    <div class="indicard">
      <h3>Faturadas</h3>
      <p>Total: {{ chargable }}</p>
      <p>Pagas: {{ chargableAndPaid }}</p>
      <p>Não pagas: {{ chargableUnpaid }}</p>
    </div>

    <div class="indicard">
      <h3>Renda</h3>
      <p>Total: {{ currency(totalRevenue) }} <span v-if="revenueGrowth" :class="[ revenueGrowth?.style || '' ]">{{ revenueGrowth.percentage }}</span></p>
      <p>Recebido: <span class="up">{{ currency(totalEarned) }}</span></p>
      <p>Devido: <span class="down">{{ currency(totalOutstanding) }}</span></p>
    </div>

  </div>
</template>

<style scoped>
/* as soon as --card-i is defined, CSS will compute it and never change it */
@property --card-i {
  syntax: "<integer>";
  inherits: true;
  initial-value: 0;
}

.grid {
  display: grid; gap: 1rem; grid-template-columns: repeat(auto-fill, minmax(min(220px, 100%), 1fr));
  width: 100%; padding: 1rem 1.2rem; box-sizing: border-box
}

.indicard {
  display: flex; flex-direction: column; justify-content: center;
  padding: 1rem; border: none; border-radius: 14px;
  background: var(--white); box-shadow: var(--shadow-m);
  
  --card-i: sibling-index();
  --delay: calc((var(--card-i) - 1) * 500ms);
}

.indicard > * {
  font-size: 1rem; margin: .5em 0; text-align: center;
  --delay: calc((var(--card-i) - 1) * 500ms + sibling-index() * 200ms);
}

.indicard, .indicard > * {
  @media (prefers-reduced-motion: no-preference) {
    animation: fade-in 600ms backwards;
    animation-delay: var(--delay);
  }
}

@keyframes fade-in {
  from {
    opacity: 0;
    translate: 0 25px;
  }
  to {
    opacity: 1;
    translate: 0 0;
  }
}

.up { color: var(--green) }
.down { color: var(--red) }
</style>
