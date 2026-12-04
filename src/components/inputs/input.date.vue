<script setup>
import { computed, useId } from 'vue'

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
const time = computed(() => props.modelValue ? temporal.timeISO(props.modelValue) : '')

// date is ISO string, modelValue is milliseconds
const date = computed({
  get() {
    if (!props.modelValue) return ''
    return temporal.dateISO(props.modelValue, props.tz)
  },
  set(newValue) {
    const ms = temporal.ms(newValue, time.value, props.tz)
    const valid = newValue && isValidDate(ms)
    if (!valid) return
    emit('update:modelValue', ms)
  }
})

const empty = computed(() => !date.value)

const range = computed(() => ({
  min: props.min ? temporal.dateISO(props.min, props.tz) : '',
  max: props.max ? temporal.dateISO(props.max, props.tz) : ''
}))

// METHODS
// opens dialog picker with a single click
const handleFocus = (ev) => requestAnimationFrame(() => ev.target.showPicker?.())
</script>

<template>
<div class="form-group">
  <label :for="id" :class="{ empty }">{{ ph }}</label>
  <input :id ="id" :class="{ empty }" type="date" v-model="date" :min="range.min" :max="range.max" @focus="handleFocus" />
</div>
</template>

<style scoped>
@import "input.style.css"; 
label { --offset: 25px }
</style>