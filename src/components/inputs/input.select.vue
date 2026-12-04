<script setup>
import { useId, computed } from 'vue'
const id = useId()

const props = defineProps({
  ph: { type: String, default: () => '' },
  defaultText: String,
  options: Array,
  value: String,
  label: String
})

const modelValue = defineModel()

const empty = computed(() => !modelValue.value)
</script>

<template>
  <div class="form-group">
    <label :for="id" :class="{ empty }">{{ ph }}</label>

    <select :id="id" :class="{ empty }" v-model="modelValue" required>
      <option v-if="defaultText" value="" selected disabled>{{ defaultText }}</option>

      <template v-if="value && label">
        <option v-for="option in options" :key="option" :value="option[value]">{{ option[label] }}</option>
      </template>

      <template v-else>
        <option v-for="(option, i) in options" :key="option" :value="i">{{ option }}</option>
      </template>
      
    </select>
  </div>
</template>

<style scoped>
@import "input.style.css"; 
label { --offset: 0px }
</style>