import { temporal } from '@/helpers/helpers.temporal'

import { useNotifications } from '@/modules/notification/notification.store'
const notifications = useNotifications()

import { useSettings } from '@/stores/settings.store'
import { useStudents } from "@/stores/students.store"
import { useEvents   } from '@/stores/events.store'

const settings = useSettings().settings
const studentStore = useStudents()
const eventStore = useEvents()

// --- EVENTS ---
notifications.setupWatcher(
  eventStore.future, 
  'events', 
  ['id_student', 'epoch', 'duration', 'status', 'minutesBefore'],
  (event) => {
    if (!event.status || !event.id_event || !event.id_student || !event.epoch) return
    if (event.status !== 'scheduled') return

    const id = event.id_event
    const student = studentStore.getSt(event.id_student)
    const name    = student.student_name.trim().replace(/\s+/g, ' ')
    const phone   = student.student_phone ? student.student_phone : student.parent_phone
    const address = student?.address

    const end = temporal.add(event.epoch, { minutes: event.duration })
    const head = `${temporal.timeISO(event.epoch)} - ${temporal.timeISO(end)}`
    const body = address ? address : `${body_head}: Sua próxima aula com ${name} é em ${temporal.formatDuration(minutesBefore * 60)}`

    return {
      id,
      timestamp: event.epoch,
      // timezone: '',
      // notifyAt: '',
      title: `${head}: ${name}`,
      summaryText: `Em ${temporal.formatDuration(event.minutesBefore * 60)}`,
      body,
      largeBody: phone ? `${body} - ${phone}` : body,
      extra: {
        eventId: id,
        studentId: student.id_student,
        address: student?.address || '',
        whatsapp: whatsappLink(phone),
        maps: mapsLink(address)
      },
      action: student.address ? 'event_actions_full' : 'event_actions_no_map',
    }
  }
)

// --- BIRTHDAYS ---
notifications.setupWatcher(
  studentStore.students, 
  'birthdays', 
  ['student_name', 'dob'],
  (student) => {
    if (!student.id_student || !student.student_name || !student.dob) return

    const id = student.id_student
    const name  = student.student_name.trim().replace(/\s+/g, ' ')
    const phone = student.student_phone ? student.student_phone : student.parent_phone
    const day   = settings.notBirthDayBefore ? 'amanhã' : 'hoje'

    const head = `Envie os parabéns :)`
    const body  = `${name} faz aniversário ${day}! 🎉🎂`

    const offset = settings.notBirthDayBefore ? -1 : 0
    const ms = temporal.add(student.dob, { days: offset, hours: 9 })
    const notifyAt = temporal.plainDateTime(ms)

    return {
      id,
      title: `Aniversário de ${name}`,
      summaryText: head,
      body,
      largeBody: `${body} ${head}`,
      notifyAt,
      extra: {
        studentId: id,
        phone
      },
      actionTypeId: 'birthday_actions',
    }
  }
)

/*
--- Expected structure ---

const payload = {
  id: string, // uuid

  title: string,
  body: string,
  largeBody: string,
  summaryText: string,

  date: string, // YYYY-MM-DD
  time: string, // hh:mm
  timestamp: number,
  notifyAt: date, // new Date()

  actionType: string,
  extra: object,  // any extra content required for actions
}

*/