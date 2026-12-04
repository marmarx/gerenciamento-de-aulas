import Dexie from 'dexie'
import { db } from '@/db/db.definition'
import { eventValue } from '@/stores/events.helpers'

import { weekLabel } from '@/helpers/helpers.week'
import { shortDateLabel } from '@/helpers/helpers.date'
import { formatDuration } from '@/helpers/helpers.time'
import { currency } from '@/helpers/helpers.text'

/*
  - option A: list events and their grand total
  - option B: list events, payments, as well as previous and current balance
  - allow filtering by student and period (start, end)
*/

export const fetchReportData = async (studentId, startEpoch, endEpoch) => {
  if (!studentId || !startEpoch || !endEpoch) return null

  // 1. Fetch period events and payments
  const [events, payments] = await Promise.all([
    db.events  .where('[id_student+epoch]').between([studentId, startEpoch], [studentId, endEpoch], true, true).toArray(),
    db.payments.where('[id_student+epoch]').between([studentId, startEpoch], [studentId, endEpoch], true, true).toArray()
  ])

  const evtTotal = events  .reduce((acc, e) => acc + eventValue(e), 0)
  const payTotal = payments.reduce((acc, p) => acc + (p.value || 0), 0)
  const subtotal = payTotal - evtTotal

  // 2. Fetch past transactions before the start date using Dexie.minKey
  const prevEnd = startEpoch - 1
  const [prevEvents, prevPayments] = await Promise.all([
    db.events  .where('[id_student+epoch]').between([studentId, Dexie.minKey], [studentId, prevEnd]).toArray(),
    db.payments.where('[id_student+epoch]').between([studentId, Dexie.minKey], [studentId, prevEnd]).toArray()
  ])

  const prevEvtTotal = prevEvents  .reduce((acc, e) => acc + eventValue(e), 0)
  const prevPayTotal = prevPayments.reduce((acc, p) => acc + (p.value || 0), 0)

  // 3. Compute starting and ending balances for the report period
  const startBalance  = prevPayTotal - prevEvtTotal
  const endBalance   = startBalance + subtotal

  return {
    events, payments,
    evtTotal, startBalance, endBalance
  }
}

export const writeReport = (data, showPays, showCanc) => {
  const txtArray = []
  const balanceFormat = (red, bal) => red === null ? currency(bal) : `<span style="color:${red ? 'var(--red)' : 'var(--green)'}">${currency(bal)}</span>`
  
  if(showPays) {
    const balanceStart = `<b>Saldo anterior</b>: ${balanceFormat(data.startBalance < 0, data.startBalance)}<br/><br/>`
    txtArray.push(balanceStart)
  }

  txtArray.push(`<b>Aulas:</b><br/>`)

  if (data.events.length === 0) txtArray.push('Nenhuma aula dada no período<br/>')
  else {
    let count = 0
    data.events.forEach(e => {
      if(!showCanc && e.status === 'canceled') return
      
      let text = ''
      if (e.status === 'canceled') text = 'cancelada'
      else {
        if (e.experimental) text = 'experimental, '
        else {
          count++
          text = `${count}ª aula, `
        }
        const dur = e.duration * 60
        text += `${formatDuration(dur)}`
      }
      const value = eventValue(e) || 0
      const valueTxt = currency(e.experimental ? 0 : Math.abs(value))
      const dateLabel = `${weekLabel(e.epoch, false)}, ${shortDateLabel(e.epoch)}`

      const event = `${dateLabel} (${text}) • ${valueTxt}<br/>`
      txtArray.push(event)
    })
  }

  if(showPays) {
    txtArray.push(`<br><b>Pagamentos:</b><br/>`)

    if (data.payments.length === 0) txtArray.push('Nenhum pagamento no período<br/>')
    else {
      data.payments.forEach(p => {
        const dateLabel = `${weekLabel(p.epoch, false)}, ${shortDateLabel(p.epoch)}`
        const payment = `${dateLabel} • ${currency(p.value)}<br/>`
        txtArray.push(payment)
      })
    }
  }

  const totalTx = showPays ? 'Saldo atual' : 'Total'
  const balance = showPays ? data.endBalance : data.evtTotal
  const color   = showPays ? (data.endBalance < 0) : null

  const balanceEnd = `<br><b>${totalTx}</b>: ${balanceFormat(color, balance)}`
  txtArray.push(balanceEnd)

  return txtArray.join('')
}