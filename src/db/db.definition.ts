/*
Powered by IndexedDB + Dexie
npm install dexie
@/stores/database/database.definition.ts
*/

// .where()  handle indexed properties
// .filter() handle non-indexed properties

import { Dexie, type EntityTable } from 'dexie';

interface student {
  id_student: String,
  added_on: Number,   // temporal ms epoch
  paused: Boolean,

  student_name: String,
  student_phone: String,
  dob: String,
  school: String,
  year: String,

  parent: String,
  parent_phone: String,
  parent_2: String,
  parent_2_phone: String,

  address: String,
  meeting: String,
  weekly_schedule: Array<{ weekDay: number; timeDay: string; subject: string }> // [{ weekDay: Number, timeDay: String, subject: String }],
  minutesBefore: Number,

  start_date: Number,   // temporal ms epoch
  end_date: Number,     // temporal ms epoch
  obs: String,

  cost: Number,
  duration: Number,     // miliseconds
  variableCost: Boolean,

  chargeCancelation: Boolean,
  freeCancelationBefore: Number,   // miliseconds
  cancelationFee: Number,
}

interface event {
  id_event: String,
  id_student: String,

  subject: String,
  added_on: Number,       // temporal ms epoch

  originalEpoch: Number,  // temporal ms epoch
  epoch: Number,          // temporal ms epoch
  timezone: String,       // e.g. 'America/Sao_Paulo'
  duration: Number,       // minutes

  added_manually: Boolean,
  rescheduled: Boolean,
  status: 'scheduled' | 'done' | 'canceled',
  canceledAt: Number,     // temporal ms epoch
  
  experimental: Boolean,
  cost: Number,
  variableCost: Boolean,
  
  chargeCancelation: Boolean,
  freeCancelationBefore: Number,  // miliseconds
  cancelationFee: Number,
  
  minutesBefore: Number,
  obs: String,
}

interface payment {
  id_pay: String,
  id_student: String,
  
  epoch: Number,         // temporal ms epoch
  timezone: String,
  value: Number,
  balanced: Boolean,
  
  added_on: Number,     // temporal ms epoch
  obs?: String
}

// setting database tables and primary keys
const db = new Dexie('gestaoDeAulas') as Dexie & {
  students: EntityTable<student, 'id_student'>;
  events:   EntityTable<event,   'id_event'>;
  payments: EntityTable<payment, 'id_pay'>;
};

// setting de DB tables, primary keys and indexes for fast queries
db.version(3).stores({
  students: 'id_student, student_name, paused',
  events:   'id_event, id_student, [id_student+epoch], epoch, status',
  payments: 'id_pay,   id_student, [id_student+epoch], epoch',
})

export { db }