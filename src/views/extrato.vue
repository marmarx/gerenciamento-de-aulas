<script setup>
import inputSelect from '@/components/inputs/input.select.vue'

import { computed } from 'vue'
import { storeToRefs } from 'pinia'

import { temporal } from '@/helpers/helpers.temporal'
import { currency, toSentenceCase } from '@/helpers/helpers.text'
import { hasContent } from '@/helpers/helpers.utility'

import { useStatement } from '@/composables/statement'
import { useRouter } from 'vue-router'

import { useStudents } from '@/stores/students.store'
import { useEvents   } from '@/stores/events.store'
import { usePayments } from "@/stores/payment.store"

// STORE INITIATION
const studentStore = useStudents()
const eventStore   = useEvents()
const paymentStore = usePayments()

// LOCAL STATE
const { students, selectedId } = storeToRefs(studentStore)
const statementObj = useStatement(selectedId).statement
const router = useRouter()

// COMPUTED STATE
const statement = computed(() => {
  if(!hasContent(statementObj.value)) return []
  return Object.values(statementObj.value).reverse()
})

// NAVIGATION
const editEntry = (type, id) => {
  if(type === 'Aula') {
    eventStore.selectedId = id
    router.push('/aula')
  } else {
    paymentStore.selectedId = id
    router.push('/pagamento')
  }
}
</script>

<template>
  <div class="section">
    <h2>Extrato</h2>
    
    <div class="container smallContainer">
      <inputSelect defaultText="Selecione um aluno" ph="Aluno" class="w100" :options="students" label="student_name" value="id_student" v-model="studentStore.selectedId" />
    </div>

    <div v-if="studentStore.selectedId" class="container smallContainer exData">
      <template v-if="statement.length" v-for="month in statement" :key="month.label">

          <div class="exHead">
            <p class="exMonth">{{ toSentenceCase(month.label) }}</p>
            <p class="exSubtotal">
              <span>Saldo</span>
              <span :style="{ color: month.balance < 0 ? 'var(--red)' : 'var(--green)' }">{{ currency(month.balance) }}</span>
            </p>
          </div>

          <div v-for="item in month.items" :key="item.id" class="exItem" @click="editEntry(item.type, item.id)">
            <div class="exRow">
              <div class="icon-wrapper">
                <div v-if="item.type === 'Pagamento' || item.status === 'scheduled'" class="icon icon-event" :style="{'--today-day': `'${temporal.day(item.epoch)}'`}"></div>
                <div v-else-if="item.status === 'canceled'" class="icon icon-canceled"></div>
                <div v-else-if="item.status === 'done'" class="icon icon-done"></div>
              </div>
              <div class="exCol">
                <div class="exTitle">{{ item.type }} <span class="exStatus" v-if="item.status === 'canceled'">(cancelada)</span></div>
                <div class="exText">{{ item.dateStamp }}</div>
                <div v-if="item.details" class="exText">{{ item.details }}</div>
              </div>
              <div class="exTotal">
                <span :class="{ up: item.total > 0, down: item.total < 0 }">{{ item.total === 0 ? currency(0) : currency(item.total) }}</span>
              </div>
            </div>
          </div>

      </template>
      <p v-else style="text-align: center">Nenhum dado.</p>
    </div>
    <p v-else>Selecione um aluno acima.</p>
  </div>
</template>

<style scoped>
@import "@/assets/list.css";
</style>