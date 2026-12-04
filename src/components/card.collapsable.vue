<script setup>
import { ref, computed } from 'vue'
const props = defineProps({ invert: { type: Boolean, default: () => false }})

const opened = ref(false)

const txt = computed(() => {
  const text = opened.value ? 'Ocultar' : 'Editar'
  const icon = opened.value ? '▲' : '▼'

  return props.invert ? `${icon} ${text}` : `${text} ${icon}`
})
</script>

<template>
  <div class="collapsible-card">
    <div class="cc-head" @click.stop="opened = !opened">
      <slot name="head" :txt="txt" />
    </div>

    <div class="cc-details" :class="{ hid: !opened }">
      <slot name="details" />
    </div>
  </div>
</template>

<style scoped>
.collapsible-card {
  display: grid; width: 100%;
  border-radius: 5px;
  overflow: hidden;
  box-shadow: var(--shadow-m);
  interpolate-size: allow-keywords; /* allow animations with: auto, fit-content, fill-available */
  transition-behavior: allow-discrete; /* allow animations with: display , visibility, var(--myVar) */
  
  & .cc-head {
    display: flex; flex-direction: row;
    gap: 0 2em; 
    padding: 1.1em .8em;
    cursor: pointer;
    isolation: isolate;
    justify-content: space-between;
    align-items: flex-end;
    background: var(--white);
    box-shadow: var(--shadow-s);
  }

  & .cc-details {
    height: auto;
    display: flex; flex-direction: column;
    background: oklch(from var(--body-back) calc((1 + l)/2) c h);
    background: var(--body-back);
    box-shadow: var(--shadow-dark);

    padding: .8em 1.8em 1.4em;
    overflow: hidden;
    transition: height 1000ms ease allow-discrete, padding 1000ms ease allow-discrete;
    &.hid { height: 0; padding: 0 1.8em }

    /* & > * { width: 100% } */
    /* & > * > * { background: #fff } */
  }
}
</style>