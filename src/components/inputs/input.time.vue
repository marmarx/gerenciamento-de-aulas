<script setup>
import { useId, computed } from 'vue'

import { timezone } from '@/helpers/helpers.main';
import { temporal } from '@/helpers/helpers.temporal'
import { isValidDate } from '@/helpers/helpers.date'

const props = defineProps({
  modelValue: [Number, String],
  min: { type: Number, default: () => 0 },
  max: { type: Number, default: () => 0 },
  tz:  { type: String, default: () => timezone },
  ph:  { type: String, default: () => 'Data' },
})

const emit = defineEmits(['update:modelValue'])

// LOCAL STATE
const id = useId()
const date = computed(() => props.modelValue ? temporal.dateISO(props.modelValue) : '')

// time in ISO string, modelValue in milliseconds
const time = computed({
  get() {
    if (!props.modelValue) return ''
    return temporal.timeISO(props.modelValue, props.tz)
  },
  set(newVal) {
    const ms = temporal.ms(date.value, newVal, props.tz)
    const valid = newVal && isValidDate(ms)
    if (!valid) return
    emit('update:modelValue', ms)
  }
})

const empty = computed(() => !time.value)

const range = computed(() => ({
  min: props.min ? temporal.timeISO(props.min, props.tz) : '',
  max: props.max ? temporal.timeISO(props.max, props.tz) : ''
}))

// METHODS
// opens dialog picker with a single click
const handleFocus = (ev) => requestAnimationFrame(() => ev.target.showPicker?.())
</script>

<template>
<div class="form-group">
  <label :for="id" :class="{ empty }">{{ ph }}</label>
  <input :id ="id" :class="{ empty }" type="time" v-model="time" :min="range.min" :max="range.max" @focus="handleFocus"/>
</div>
</template>

<style scoped>
@import "input.style.css"; 
label { --offset: 25px }
</style>