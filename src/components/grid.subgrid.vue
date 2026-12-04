<script setup>
defineProps({ numChildren: Number })
</script>

<template>
<div class="subgrid" :style="{'--n-of-children': numChildren }">
  <slot></slot>
</div>
</template>

<style scoped>
.subgrid {
  width: 100%;
  box-sizing: border-box;
  display: grid; gap: 1rem;

  & > * { display: grid; gap: 0; white-space: unset }
  & > * > * { white-space: unset }

  &.row {
    grid-template-columns:
      repeat(auto-fill, minmax(min(30ch, 100%), 1fr));
  }
  &.row > * {
    grid-template-rows: subgrid;
    grid-row: span var(--n-of-children, 1);
  }

  &.column {
    grid-template-rows: repeat(auto-fill, 1fr);
  }
  &.column > * {
    grid-template-columns: subgrid;
    grid-column: span var(--n-of-children, 1);
    align-items: center;
  }

  /* & > *:has(> :nth-child(2):last-child) { --n-of-children: 2 } */
}
</style>