<script setup>
import CardCollapsable from '@/components/card.collapsable.vue'
import inputSelect from '@/components/inputs/input.select.vue'
import inputText from '@/components/inputs/input.text.vue'

import { computed } from 'vue'
import { longWeekdays, findWeekday } from '@/helpers/helpers.week'

const props = defineProps({ schedule: Object, index: Number })
const emit  = defineEmits(['update:schedule'])

const schedule = computed({
  get() { return props.schedule },
  set(newValue) { emit('update:schedule', newValue) }
})

const txtSchedule = (s) => {
  if (!s.weekDay || !s.timeDay) return null
  
  const wd = findWeekday(s.weekDay)
  const label = wd?.label || 'Dia da semana'
  return [label, s.timeDay, s.subject].filter(Boolean).join(' • ')
}

const scheduleRead = computed(() => txtSchedule(schedule.value) || 'Novo horário')
</script>

<template>
  <CardCollapsable>
    <template #head="slotProps">
      <p>{{ scheduleRead }}</p>
      <p>{{ slotProps.txt }}</p>
    </template>
    <template #details>
      <inputSelect :id="`wday-${index}`"               v-model="schedule.weekDay" ph="Dia" defaultText="Dia da semana"
        :options="longWeekdays" label="label" value="value" :defaultDisabled="false" />
      <inputText   :id="`time-${index}`" type="time"   v-model="schedule.timeDay" ph="Horário" class="time" />
      <inputText   :id="`subj-${index}`" type="text"   v-model="schedule.subject" ph="Disciplina"  />
    </template>
  </CardCollapsable>
</template>

<style scoped>
p { margin: 0; padding: 0 }
p:last-child { font-size: .8em; opacity: 70% }
</style>