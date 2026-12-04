import router from '@/router'
import { Browser } from '@capacitor/browser'
import { defineActionType, defineActionHandler } from './notification.actions'
import { toastShow } from '@/modules/toast/toastShow'

import { useStudents } from "@/stores/students.store"
import { useEvents } from '@/stores/events.store'

const toastRoute = (msg) => {
  router.push('/')
  toastShow(msg)
}

export const initNotificationConfig = () => {
  // 1. DEFINE BUTTON TYPES
  defineActionType('event_actions_full', [
    { id: 'student',  title: 'Aluno' },
    { id: 'maps',     title: 'Map' },
    { id: 'whatsapp', title: 'Whatsapp' }
  ])

  defineActionType('event_actions_no_maps', [
    { id: 'student',  title: 'Aluno' },
    { id: 'whatsapp', title: 'Whatsapp' }
  ])

  defineActionType('birthday_actions', [
    { id: 'call',      title: 'Ligar' },
    { id: 'whatsapp',  title: 'Whatsapp' }
  ])

  // 2. DEFINE ACTION HANDLERS
  defineActionHandler('tap', async (notif) => {
    if (notif.extra?.eventId) {
      useEvents().selectedId = notif.extra.eventId
      router.push('/aula')
    } else if (notif.extra?.studentId) {
      useStudents().selectedId = notif.extra.studentId
      router.push('/aluno')
    } else {
      toastRoute('Não encontrado')
    }
  })

  defineActionHandler('student', async (notif) => {
    if (notif.extra?.studentId) {
      useStudents().selectedId = notif.extra.studentId
      router.push('/aluno')
    } else {
      toastRoute('Aluno não encontrado')
    }
  })

  defineActionHandler('maps', async (notif) => {
    if (notif.extra?.maps) {
      await Browser.open({ url: notif.extra.maps })
    } else {
      toastRoute('Não há endereço cadastrado')
    }
  })

  defineActionHandler('whatsapp', async (notif) => {
    if (notif.extra?.whatsapp) {
      await Browser.open({ url: notif.extra.whatsapp })
    } else {
      toastRoute('Sem contato disponível')
    }
  })

  defineActionHandler('call', async (notif) => {
    if (notif.extra?.phone) {
      await Browser.open({ url: `tel:${notif.extra.phone}` })
    } else {
      toastRoute('Sem telefone cadastrado')
    }
  })
}