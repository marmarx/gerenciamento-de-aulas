import { ref, computed } from "vue"
import { defineStore } from "pinia"

// import { live } from "@/data/data.live"
import { save } from "@/data/data.save"
import { raw }  from "@/data/data.create"
import { get }  from "@/data/data.get"
import { set }  from "@/data/data.set"
import { del }  from "@/data/data.del"

export const usePayments = defineStore('payments', () => {
  // LOCAL STATE
  const selectedId = ref('')
  
  // COMPUTED STATE  
  // const paymentsRef = live.payments() // live returns a proxy
  // const payments = computed(() => paymentsRef.value || [])
  // const isLoaded = computed(() => paymentsRef.value !== null && paymentsRef.value !== undefined)

  // METHODS
  const getPay = (id) => get.payment(id)
  const newPay = ()   => raw.payment()

  const upPay  = (payload) => save(payload, set.payment)
  // const upPays = (payload) => save(payload, set.payments)

  const delPay  = (id)  => del.payment (id)
  // const delPays = (ids) => del.payments(ids)

  return {
    selectedId,
    getPay, newPay, upPay, delPay,
  }
})