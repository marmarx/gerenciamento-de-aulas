<script setup>
import inputSelect from '@/components/inputs/input.select.vue'
import inputDate   from '@/components/inputs/input.date.vue'
import InputNumber from '@/components/inputs/input.number.vue'

import { ref, computed, onMounted } from 'vue'
import { toastShow } from '@/modules/toast/toastShow'

import { useStudents } from "@/stores/students.store"
import { usePayments } from "@/stores/payment.store"
import { useRouter } from 'vue-router'

const studentStore = useStudents()
const paymentStore = usePayments()
const router = useRouter()

// LOCAL STATE
const payment = ref(null)
const isNewPayment = paymentStore.selectedId ? false : true

payment.value = paymentStore.selectedId
  ? await paymentStore.getPay(paymentStore.selectedId)
  : paymentStore.newPay()

// UTILITY
const isDisabled = computed(() => !payment.value.id_student || !payment.value.epoch || !payment.value.value)

// NAVIGATION
const exitView = () => {
  if (router.options.history.state.back) router.back()
  else router.push('/agenda')
}

const savePay = async () => {
  await paymentStore.upPay(payment.value)
  studentStore.updateLists()
  exitView()
}

const removePay = async () => {
  await paymentStore.delPay(payment.value.id_pay)
  studentStore.updateLists()
  exitView()
}

// HOOKS
onMounted(() => {
  if(studentStore.students.length) return
  
  router.push('/aluno/editar')
  toastShow('Não há alunos!', 'Comece adicionando um aluno :)')
})
</script>

<template>
  <div class="section">
    <h2>{{ isNewPayment ? 'Novo' : `Editar` }} Pagamento</h2>

    <div class="container">
      <inputSelect id="aluno" defaultText="Selecione um aluno" ph="Aluno" :options="studentStore.students" label="student_name" value="id_student" v-model="payment.id_student" />
      <inputDate   ph="Data do pagamento" v-model="payment.epoch" :tz="payment.timezone" />
      <InputNumber ph="Valor recebido"    v-model="payment.value" step="0.1" />

      <h4>Observações</h4>
      <div class="form-group">
        <textarea id="obs" placeholder="Observações" v-model="payment.obs"></textarea>
      </div>
    </div>

    <div class="flexContainer">
      <button @click="savePay()" :disabled="isDisabled">Salvar</button>
      <button  v-if="isNewPayment" @click="exitView()">Cancelar</button>
      <button  v-else @click="removePay()">Remover</button>
    </div>
  </div>
</template>

<style scoped>
label {
  width: 100%;
  flex-direction: column;
  align-items: start; gap: .2em;

  & > * { width: 100% }
}
h4 {
  font-size: 1.2em;
  margin-top: 2em;
  text-align: center;
}
</style>