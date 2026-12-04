<script setup>
import { useId } from 'vue'
const id = useId()

defineProps({
  modelValue: [String, Number, Date],
  ph:   { type: String, default: () => 'Selecione...' },
  opts: { type: Object, required: true },
})

defineEmits(["update:modelValue"])
</script>

<template>
  <div class="form-group inline-label">
    <label :for="id">
      <span>
        <p class="title"><slot name="title"></slot></p>
        <p class="helpText"><slot name="helpText"></slot></p>
      </span>

      <select @change="$emit('update:modelValue', $event.target.value)">
        <option value="" disabled>{{ ph }}</option>
        <option v-for="(value, key) in opts" :key="key" :value="key" :selected="key === modelValue">{{ value }}</option>
      </select>
    </label>
  </div>
</template>

<style scoped>
select { width: 120px }
label { width: 100%; display: grid; grid-auto-flow: column; justify-content: space-between; align-items: center; }
</style>