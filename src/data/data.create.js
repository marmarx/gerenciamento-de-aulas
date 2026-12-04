import { uuidv4 } from '@/helpers/helpers.utility'
import { temporal } from '@/helpers/helpers.temporal'
import { useSettings } from '@/stores/settings.store'

const msInMin = 60 * 1000

const getNow = () => {
  const nowMs = temporal.now()
  const now = Math.floor(nowMs / msInMin) * msInMin
  const tz  = temporal.tz()
  return { now, tz }
}

const createStudent = () => {
  const settings = useSettings().settings
  const { now, tz } = getNow()

  return {
    id_student: `student_${uuidv4()}`,
    paused: false,
    added_on: now,
    timezone: settings?.timezone || tz,

    student_name: '',
    student_phone: '',
    dob: null,
    school: '',
    year: '',

    parent: '',
    parent_phone: '',
    parent_2: '',
    parent_2_phone: '',
    
    address: '',    // address classes take place
    meeting: '',    // video call link
    weekly_schedule: [{
      weekDay: null,      // 0-6: sunday to saturday
      timeDay: '',        // hh:mm string
      subject: ''
    }],
    
    start_date: now,
    end_date: null,
    obs: '',

    cost:         settings?.cost         || 50,
    duration:     settings?.duration     || 60,   // minutes
    variableCost: settings?.variableCost || true,

    chargeCancelation:     settings?.chargeCancelation     || false,
    freeCancelationBefore: settings?.freeCancelationBefore || 60,       // minutes
    cancelationFee:        settings?.cancelationFee        || 50,       // percentage

    minutesBefore: settings?.minutesBefore || 15,
  }
}

const createEvent = () => {
  const settings = useSettings().settings
  const { now, tz } = getNow()

  return {
    id_event: `event_${uuidv4()}`,
    id_student: '',
    subject: '',
    added_on: now,
    
    epoch: now,                              // miliseconds epoch
    duration: settings?.duration || 60,        // minutes
    timezone: settings?.timezone || tz,        // Local user timezone identifier
    
    status: 'scheduled',
    added_manually: true,
    rescheduled: false,
    canceledAt: null,
    obs: '',
    
    experimental: false,
    cost:         settings?.cost         || 50,
    duration:     settings?.duration     || 60,   // minutes
    variableCost: settings?.variableCost || true,

    chargeCancelation:     settings?.chargeCancelation     || false,
    freeCancelationBefore: settings?.freeCancelationBefore || 60,       // minutes
    cancelationFee:        settings?.cancelationFee        || 50,       // percentage

    minutesBefore: settings?.minutesBefore || 15,
  }
}

const createPayment = () => {
  const settings = useSettings().settings
  const { now, tz } = getNow()

  return {
    id_pay: `payment_${uuidv4()}`,
    id_student: '',
    added_on: now,
    epoch: now,
    timezone: settings?.timezone || tz,
    value: 0,
    obs: ''
  }
}

export const raw = {
  student: createStudent,
  event:   createEvent,
  payment: createPayment
}