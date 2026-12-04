<script setup>
import { ref, computed, watch } from 'vue'
import alink from '@/components/alink.vue'

import { temporal } from '@/helpers/helpers.temporal'
import { dateLabel } from '@/helpers/helpers.date'
import { weekLabel } from '@/helpers/helpers.week'
import { timeISO, horaBR, formatDur } from '@/helpers/helpers.time'
import { mapsLink, whatsappLink } from '@/helpers/helpers.text'
import { hasContent } from '@/helpers/helpers.utility'

import { useStudents } from '@/stores/students.store'
import { useEvents } from '@/stores/events.store'
import { useSettings } from '@/stores/settings.store'
import { useClockStore } from '@/stores/clock.store'
import { useRouter } from 'vue-router'

const studentStore = useStudents()
const eventStore = useEvents()
const settings = useSettings().settings
const clock = useClockStore()
const router = useRouter()

// LOCAL STATE
const props = defineProps({
  id: { type: String, required: true },
  isToday: { type: Boolean, default: false }
})

const eventRef = eventStore.getLiveEv(props.id)
const event   = computed(() => eventRef.value)
const student = ref({}) 

// WATCH
watch(event, async (ev) => {
  if(!hasContent(ev)) return

  const id = ev.id_student
  if (!id) return
  
  student.value = await studentStore.getSt(id)
}, { immediate: true, deep: true })

// COMPUTED STATE
const now = computed(() => props.isToday ? clock.now : null)

const details = computed(() => {
  const ev = event.value
  if(!ev) return ''

  return [
    `${weekLabel(ev.epoch)}, ${dateLabel(ev.epoch)}`,
    horaBR(timeISO(ev.epoch)),
    ev.subject
  ].filter(Boolean).join(' • ')
})

const display = computed(() => {
  const s = student?.value || null
  const status  = event.value?.status || null

  const buttons = s ? s.address || s.meeting || s.student_phone || s.parent_phone : false
  const map     = s ? s.address && !s.meeting : false
  const restore = status ? status === 'canceled' : false
  const cancel  = settings.autoFinishEvents
  return { buttons, map, restore, cancel }
})

const endEpoch = computed(() => temporal.add(event.value.epoch, { minutes: event.value.duration }))

// timmer countdown
const countDown = computed(() => {
  const ev = event.value
  if (!hasContent(ev)) return
  if (ev.status === 'canceled') return 'Cancelada'
  if (ev.status === 'done') return 'Finalizada'
  
  if (!props.isToday) return ''
  const start = ev.epoch
  const end   = endEpoch.value

  const current = now.value
  if (end < current) return 'Passado'  // already finished

  const diff = (start - current) / 1000 // ms -> seconds
  if (diff < 1) return 'Agora'  // currently happening

  return `em ${formatDur(diff)}`
})

const isNow = computed(() => countDown.value === 'Agora')

// METHODS
const markAsDone = () => {
  const payload = { ...event.value, status: 'done' }
  eventStore.upEv(payload)
}

const cancelEvent  = () => {
  const canceledAt = temporal.now()
  const payload = { ...event.value, status: 'canceled', canceledAt }
  eventStore.upEv(payload)
}

const restoreEvent = () => {
  const payload = { ...event.value, status: 'scheduled', canceledAt: null }
  eventStore.upEv(payload)
}

const routeTo = (path) => {
  eventStore.selectedId = event.value.id_event
  router.push(path)
}
</script>

<template v-if="!student?.paused">
  <div title="Editar aula" class="card" :class="{magic: isNow, partiallyVisible: display.restore}" @click="routeTo('/aula')">

    <div class="card-title">
      <div class="name">{{ student.student_name }}</div>
      <div v-if="countDown" class="countDown">{{ countDown }}</div>
    </div>
    
    <div class="details">{{ details }}</div>
    
    <div v-if="isToday || display.buttons" class="btns">
      <template v-if="isToday">
        <div v-if="display.restore"     title="Restaurar aula" class="btn undo"     @click.stop="restoreEvent()"></div>
        <div v-else-if="display.cancel" title="Cancelar aula"  class="btn cancel"   @click.stop="cancelEvent()"> </div>
        <div v-else                     title="Finalizar aula" class="btn complete" @click.stop="markAsDone()">  </div>
      </template>
      
      <alink v-if="display.map"           title="Navegar até endereço"    class="btn navigation" :href="mapsLink(student.address)"/>
      <alink v-if="student.meeting"       title="Abrir vídeo chamada"     class="btn video"      :href="student.meeting"/>
      <alink v-if="student.student_phone" title="Whatsapp do aluno"       class="btn whatsapp"   :href="whatsappLink(student.student_phone)"/>
      <alink v-if="student.parent_phone"  title="Whatsapp do responsável" class="btn parent"     :href="whatsappLink(student.parent_phone)"/>
    </div>

  </div>
</template>