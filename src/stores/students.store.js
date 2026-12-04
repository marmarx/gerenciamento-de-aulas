import { ref, computed, watch } from "vue"
import { defineStore } from "pinia"

import { live } from "@/data/data.live"
import { save } from "@/data/data.save"
import { raw }  from "@/data/data.create"
import { get }  from "@/data/data.get"
import { set }  from "@/data/data.set"
import { del }  from "@/data/data.del"

import { service } from "./students.service"

export const useStudents = defineStore('students', () => {

  // LOCAL STATE
  const active = ref([])
  const paused = ref([])
  const selectedId = ref('')
  
  // COMPUTED STATE
  const studentsRef = live.students() // live is bounded to Dexie Live Query and returns a Vue ref
  const students = computed(() => studentsRef.value || [])
  const nameMap  = computed(() => service.mapNames(students.value))
  const isLoaded = computed(() => students.value && students.value.length > 0)
    
  // METHODS
  const newSt  = ()    => raw.student()
  const getSt  = (id)  => get.student(id)
  // const getSts = (ids) => get.students(ids)
  // const getAll = ()    => get.allStudents()

  const upSt  = (payload) => save(payload, set.student)
  // const upSts = (payload) => save(payload, set.students)

  const delSt  = (id)  => del.student (id)
  // const delSts = (ids) => del.students(ids)

  const getStEvs  = (id) => get.studentEvents  (id)
  // const getStPays = (id) => get.studentPayments(id)
  const getStName = (id) => nameMap.value.get(id)

  const updateLists = async () => {
    if (!students.value || students.value.length === 0) {
      active.value = []
      paused.value = []
      return
    }

    const res = await service.studentsStatus(students.value)
    active.value = res.active
    paused.value = res.paused
  }

  const getStudentTotals = async () => {
    if (!selectedId.value) return

    // caching requires a way to invalidate previous cache whenever student, events or payments are changed
    const totalizedStudent = await service.studentTotals(selectedId.value)
    return totalizedStudent
  }

  // WATCH
  watch(students, updateLists, { immediate: true, deep: true })

  return {
    isLoaded,
    selectedId, getStudentTotals,
    students, active, paused,
    getSt, // getSts, getAll,
    getStName, getStEvs, // getStPays, 
    newSt, upSt, delSt, // upSts, delSts,
    updateLists
  }
})