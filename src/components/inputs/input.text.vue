<script setup>
import { useId, computed } from 'vue'
const id = useId()

const props = defineProps({
  modelValue: [String, Number, Date],
  ph:   { type: String, default: () => '' },
  type: { type: String, default: () => 'text' },
  numberDefs: Object
})

const emit = defineEmits(["update:modelValue"])

// LOCAL STATE
const inputsWithPlaceholder = ['date', 'time', 'datetime-local', 'month', 'week']
const hasIcon = inputsWithPlaceholder.includes(props.type)
const empty = computed(() => !props.modelValue)

// METHODS
const handleFocus = (ev) => {
  ev.target.type = props.type
  requestAnimationFrame(() => ev.target.showPicker?.())   // opens dialog picker with a single click
}
const handleBlur = ev => { ev.target.type = ev.target.value ? props.type : 'text' }

</script>

<template>
  <div class="form-group">
    <label :for="id" :class="{ empty }" :style="{'--offset': hasIcon ? '25px' : '0px'}">{{ ph }}</label>

    <input v-if="hasIcon" type="text" :class="{ empty }"
      @focus="handleFocus" @blur="handleBlur" :min="numberDefs?.min" :max="numberDefs?.max"
      :id="id" :value="modelValue" @input="$emit('update:modelValue', $event.target.value)"
    />

    <input v-else :type="type" :class="{ empty }"
      :id="id" :value="modelValue" @input="$emit('update:modelValue', $event.target.value)"
    />
  </div>
</template>

<style scoped>
@import "input.style.css";
</style>