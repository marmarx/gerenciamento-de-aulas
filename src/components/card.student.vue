<script setup>
import { currency } from '@/helpers/helpers.text'

import { useRouter } from 'vue-router'
const router = useRouter()

import { useStudents } from '@/stores/students.store'
const studentStore = useStudents()

// PROPS
const props = defineProps({ student: { type: Object, required: true } })

// METHODS
const routeTo = (path) => {
  studentStore.selectedId = props.student.id
  router.push(path)
}
</script>

<template>
  <div title="Ver perfil do aluno" class="card" @click="routeTo('/aluno')">

    <div class="card-title">
      <div class="name">{{ student.name }}</div>
      <div class="ampel status" :class="{ paused: student.paused }"></div>
    </div>

    <div class="details">{{ student.weekly }}</div>
    <div class="details">Saldo: <span class="status" :class="{paused: student.balance < 0}">{{ currency(student.balance) }}</span></div>
    
    <div class="btns">
      <div title="Editar aluno"  class="btn edit"    @click.stop="routeTo('/aluno/editar')"></div>
      <div title="Ver extrato"   class="btn extrato" @click.stop="routeTo('/extrato')">      </div>
      <div title="Ver relatório" class="btn report"  @click.stop="routeTo('/relatorio')">    </div>
    </div>
    
  </div>
</template>