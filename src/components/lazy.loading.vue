<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const emit = defineEmits(['load'])
const scrollTrigger = ref(null)
let observer = null

onMounted(() => {
  observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) emit('load')
  }, { threshold: 0.1 })

  if (scrollTrigger.value) observer.observe(scrollTrigger.value)
})

onUnmounted(() => observer?.disconnect())
</script>

<template>
  <slot></slot>
  <div ref="scrollTrigger" style="height: 1px"></div>
</template>

<style>
.lazyload {
  content-visibility: auto!important;
  contain-intrinsic-size: auto var(--height)!important;
}
</style>

<!-- 
--- USAGE ---

<script setup>
import LazyLoading from './lazy.loading.vue'

import { ref } from 'vue'
const studentId = ref('student_b1231266-61fa-4836-a338-e245f9c80924')

import { useTransactions } from '@/composables/transactions'
const transactions = useTransactions(studentId)
</script>

<template>
  <select v-model="transactions.tableName">
    <option value="events">Aulas</option>
    <option value="payments">Pagamentos</option>
  </select>

  <LazyLoading>
    <div v-for="(item, key) in transactions.items" :key="key">
      {{ item.label }} - Total: {{ item.total }}
      <div v-for="(transaction, i) in item.items" :key="i">
        {{ transaction }}
        <br />
      </div>
    </div>
  </LazyLoading>

  <div v-if="transactions.isLoading && transactions.hasMore">
    Loading more results...
  </div>

  <div v-if="!transactions.hasMore">
    All items loaded!
  </div>
</template>
-->