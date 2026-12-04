<script setup>
import { useId, ref, watch } from 'vue'
const id = useId()

const props = defineProps({
  ph:   { type: String, default: () => '' },
  min:  { type: [Number, String], default: () => '' },
  max:  { type: [Number, String], default: () => '' },
  step: { type: [Number, String], default: () => '' }
})

const modelValue = defineModel()
const empty = ref(!props.modelValue) // true when empty, false when not empty
  
// WATCH
watch(() => props.modelValue, (v) => empty.value = !v)
</script>

<template>
<div class="form-group">
  <label :for="id" :class="{ empty }" v-if="ph">{{ ph }}</label>
  <input :id ="id" :class="{ empty }" type="number" v-model="modelValue" :min="min" :max="max" :step="step" @focus="handleFocus" @blur="handleBlur"/>
</div>
</template>

<style scoped>
@import "input.style.css"; 
label { --offset: 0px!important }

.form-group:focus-within label,
.form-group:hover label
{ --offset: 25px!important }
</style>