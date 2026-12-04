<script setup>
import { useId } from 'vue'
const id = useId()

defineProps({
  modelValue: [String, Number, Date],
  if:   { default: () => 1 },
  ph:   { type: String, default: () => '' },
  type: { type: String, default: "number" },
  numberDefs: Object
})

defineEmits(["update:modelValue"])
</script>

<template>
  <div v-if="if" class="form-group inline-label">
    <label :for="id">
      <span>
        <p class="title"><slot name="title"></slot></p>
        <p class="helpText"><slot name="helpText"></slot></p>
      </span>
      <input :type="type" :min="numberDefs?.min" :max="numberDefs?.max" :step="numberDefs?.step" class="tac"
        :id="id" :placeholder="ph" :value="modelValue" @input="$emit('update:modelValue', $event.target.value)">
    </label>
  </div>
</template>

<style scoped>
input { width: 120px }
label { width: 100%; display: grid; grid-auto-flow: column; justify-content: space-between; align-items: center; }
</style>