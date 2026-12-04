import { temporal } from '@/helpers/helpers.temporal'
import { currency } from '@/helpers/helpers.text'
import { eventValue, eventCancelPolicy } from '@/stores/events.helpers'

import { useStudents } from "@/stores/students.store"
const studentStore = useStudents()

// prepare payload for XLSX export
export const prepareTables = (data) => {
  const preparedData = { Alunos:[], Aulas:[], Pagamentos:[] }

  data.students.forEach(s => {
    const newStudent = {
      // 'Id': s.id_student,
      'Nome': s.student_name,
      'Status': s.paused ? 'Pausado' : 'Ativo',
      'Telefone': s.student_phone,
      'Data de Nascimento': s.dob,
      'Escola': s.school,
      'Ano': s.year,
      'Nome do Responsável': s.parent,
      'Telefone do Responsável': s.parent_phone,
      'Nome do Responsável 2': s.parent_2,
      'Telefone do Responsável 2': s.parent_2_phone,
      'Endereço': s.address,
      'Início de contrato': temporal.dateISO(s.start_date),
      'Fim de contrato': temporal.dateISO(s.end_date),
      'Horários semanais': s.weekly_schedule,
      'Adicionado em': temporal.dateISO(s.added_on),
      'Observações': s.obs
    }
    preparedData.Alunos.push(newStudent)
  })

  data.events.forEach(e => {
    const student_name = studentStore.getStName(e.id_student) || 'Undefined'
    const end = temporal.add(e.epoch, { minutes: e.duration })

    const newEvent = {
      // 'Id Aluno': e.id_student,
      'Aluno': student_name,
      'Data de início': temporal.dateISO(e.epoch),
      'Horário de início': temporal.timeISO(e.epoch),
      'Data de fim': temporal.dateISO(end),
      'Horário de fim': temporal.timeISO(end),
      'Valor unitário': e.cost,
      'Duração': e.duration,
      'Política de precificação': e.variableCost ? 'por hora' : 'fixo',
      'Política de cancelamento': eventCancelPolicy(e),
      'Experimental': e.experimental ? 'Sim' : 'Não',
      'Valor total': currency(eventValue(e)),
      'Tipo de agendamento': e.added_manually ? 'Manual' : 'Automático',
      'Adicionada em': temporal.dateISO(e.added_on),
      'Remarcado': e.rescheduled ? 'Sim' : 'Não',
      'Data original': temporal.dateISO(e.originalDate),
      'Horário original': temporal.timeISO(e.originalTime),
      'Status': e.status === 'scheduled' ? 'Agendada' : (e.status === 'done' ? 'Finalizada' : 'Cancelada'),
      'Cancelado em': e.canceledAt ? temporal.dateISO(e.canceledAt) : 'Não cancelado',
      'Observações': e.obs
    }
    if(e.subject) newEvent['Matéria'] = e.subject
    preparedData.Aulas.push(newEvent)
  })

  data.payments.forEach(p => {
    const student_name = studentStore.getStName(p.id_student) || 'Undefined'

    const newPayment = {
      // 'Id Aluno': p.id_student,
      'Aluno': student_name,
      'Data': temporal.dateISO(p.epoch),
      'Valor': p.value,
      'Adicionado em': temporal.dateISO(p.added_on),
      'Observações': p.obs
    }
    preparedData.Pagamentos.push(newPayment)
  })

  return preparedData
}