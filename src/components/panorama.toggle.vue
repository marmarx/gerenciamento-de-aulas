<script setup>
const props = defineProps({ options: Array })
const modelValue = defineModel()

import { ref } from 'vue'
const toggle = ref(null)

const changeModel = (i) => {
  const opts = Array.from(toggle.value.children)
  opts.forEach(c => c.classList.remove('active'))

  opts[i].classList.add('active')
  modelValue.value = i
}
</script>

<template>
  <div ref="toggle" class="graph-toggle">
    <div v-for="(option, i) in options" :key="option" :class="{ active: i === 0 }" @click.stop="changeModel(i)">{{ option }}</div>
  </div>
</template>

<style scoped>
.graph-toggle {
  --v: 1ch; --h: 1.2ch;

  position: absolute;
  inset: 1rem 1rem auto auto;
  background: var(--body-back);
  border-radius: 15px;
  padding: var(--v, 1ch) var(--h, 2ch);
  display: flex; flex-direction: row; gap: 2ch;
  isolation: isolate;
  font-size: 0.9rem;
  color: var(--black);
  cursor: pointer;
  anchor-name: --current-selection;

  &:before {
    content: '';
    position: absolute;
    background: var(--white);
    z-index: -1;
    border-radius: calc(15px - 0.5ch);

    top:    calc(anchor(top)    - var(--v, 1ch) / 2);
    left:   calc(anchor(left)   - var(--h, 1ch) / 2);
    right:  calc(anchor(right)  - var(--h, 1ch) / 2);
    bottom: calc(anchor(bottom) - var(--v, 1ch) / 2);
    position-anchor: --current-selection;

    transition-property: left, right;
    transition-duration: 1s;

    transition-timing-function: linear(0, 0.029 1.6%, 0.123 3.5%, 0.651 10.6%, 0.862 14.1%,
        1.002 17.7%, 1.046 19.6%, 1.064 21.6%, 1.014 38.5%, 0.994 46.3%, 1);
  }

  & > div { padding: .25ch .5ch; }
  & > div.active { anchor-name: --current-selection; }
}
</style>