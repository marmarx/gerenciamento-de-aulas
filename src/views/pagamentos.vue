<script setup>
import LazyLoading from '@/components/lazy.loading.vue'

import { ref, computed } from 'vue'
import { isMob } from '@/modules/gesture/gestureControl'

import { temporal } from '@/helpers/helpers.temporal'
import { currency, toSentenceCase } from '@/helpers/helpers.text'
import { shortDateLabel, dateLabel } from '@/helpers/helpers.date'
import { weekLabel } from '@/helpers/helpers.week'

import { useTransactions } from '@/composables/transactions'
import { useRouter } from 'vue-router'
import { useStudents } from "@/stores/students.store"
import { usePayments } from "@/stores/payment.store"

// STORE INITIATION
const studentStore = useStudents()
const paymentStore = usePayments()
const router = useRouter()

// LOCAL STATE
const sortKey = ref('date')
const sortReverse = ref(true)
const selectedStudent = ref('')

// SHARED STATE
const transactions = useTransactions(selectedStudent, 'payments')

// COMPUTED STATE
const sortedPayments = computed(() => {
  const sorted = [...transactions.rawItems.value].sort((a, b) => {
    if (sortKey.value === 'student_name') {
      const aName = studentStore.getStName(a.id_student).toLowerCase()
      const bName = studentStore.getStName(a.id_student).toLowerCase()
      return aName.localeCompare(bName)
    }

    if (sortKey.value === 'value')
      return a.value - b.value

    if (sortKey.value === 'day')
      return temporal.dateISO(a.epoch).localeCompare(temporal.dateISO(b.epoch))

    return a.epoch - b.epoch
  })
  return sortReverse.value ? sorted.reverse() : sorted
})

// METHODS
const sortBy = (key) => {
  if (sortKey.value === key) sortReverse.value = !sortReverse.value
  else {
    sortKey.value = key
    sortReverse.value = false
  }
}

const editPayment = (id) => {
  paymentStore.selectedId = id
  router.push('/pagamento')
}
</script>

<template>
  <div class="section">
    <h2>Todos os Pagamentos</h2>
    <div class="container">
      <select name="aluno" v-model="selectedStudent" required>
        <option value="" selected>Todos os alunos</option>
        <option v-for="student in studentStore.students" :key="student.id_student" :value="student.id_student">{{ student.student_name }}</option>
      </select>
    </div>

    <LazyLoading @load="transactions.loadData()">
      <div v-if="isMob" class="mobList">

        <div v-for="(group, key) in transactions.items.value" :key="key">
          <div class="exHead">
            <p class="exMonth">{{ toSentenceCase(group.label) }}</p>
            <p class="exSubtotal">Total: {{ currency(group.total) }}</p>
          </div>

          <div v-for="payment in group.items" :key="payment.id" class="exItem lazyload" :style="{ '--height': '73px' }"  @click="editPayment(payment.id)">
            <div class="exRow">
              <div class="icon-wrapper">
                <div class="icon icon-event" :style="{'--today-day': `'${temporal.day(payment.epoch)}'`}"></div>
              </div>
              <div class="exCol">
                <div class="exTitle">{{ studentStore.getStName(payment.id_student) }}</div>
                <div class="exText">{{ weekLabel(payment.epoch) }}, {{ dateLabel(payment.epoch) }}</div>
              </div>
              <div class="exTotal">
                {{ currency(payment.total) }}
              </div>
            </div>
          </div>
        </div>

        <br/>
        <p class="tac">Clique em um pagamento para editar.</p>
      </div>

      <div v-else class="container">
        <table>
          <thead><tr>
            <th @click="sortBy('student_name')">Aluno   <span v-if="sortKey === 'student_name'">{{ sortReverse ? '▲' : '▼' }}</span></th>
            <th @click="sortBy('date')">        Data    <span v-if="sortKey === 'date'">        {{ sortReverse ? '▲' : '▼' }}</span></th>
            <th @click="sortBy('value')">       Valor   <span v-if="sortKey === 'value'">       {{ sortReverse ? '▲' : '▼' }}</span></th>
          </tr></thead>
          <tbody><tr v-for="payment in sortedPayments" class="lazyload" :style="{ '--height': '45px' }" :key="payment.id_pay" @click="editPayment(payment.id_pay)">
            <td>{{ studentStore.getStName(payment.id_student) }}</td>
            <td>{{ shortDateLabel(payment.epoch) }}</td>
            <td>{{ currency(payment.value) }}</td>
          </tr></tbody>
        </table>
        <br/>
        <p class="tac">Clique em um pagamento para editar. Clique no cabeçalho para organizar.</p>
      </div>
    </LazyLoading>

  </div>
</template>

<style scoped>
@import "@/assets/list.css";
</style>