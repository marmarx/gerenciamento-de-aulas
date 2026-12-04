import { temporal } from "@/helpers/helpers.temporal"
import { shortDateLabel } from "@/helpers/helpers.date"
import { hasContent } from '@/helpers/helpers.utility'

export const reportOverlaps = (event, overlaps, getName) => {
  if (!hasContent(overlaps)) return ''

  // event
  const ev = {
    ms0: event.epoch,
    ms:  temporal.add(event.epoch, { minutes: event.duration }),
    tz:  event.timezone
  }

  ev.start = temporal.dateISO(ev.ms0, ev.tz)
  ev.end   = temporal.dateISO(ev.ms,  ev.tz)

  // conflict
  const conflicts = overlaps.map(c => {
    const name = getName(c.id_student)
    
    const conflict = {
      name,
      ms0:  c.epoch,
      ms:   temporal.add(c.epoch, { minutes: c.duration }),
      tz:   c.timezone
    }
  
    conflict.start     = temporal.dateISO(conflict.ms0, conflict.tz)
    conflict.timeStart = temporal.timeISO(conflict.ms0, conflict.tz)
  
    conflict.end       = temporal.dateISO(conflict.ms,  conflict.tz)
    conflict.timeEnd   = temporal.timeISO(conflict.ms,  conflict.tz)
  
    // compare
    const start = `${shortDateLabel(conflict.start, ev.start)}, ${conflict.timeStart}`
  
    const end = conflict.end === conflict.start
      ? conflict.timeEnd
      : `${shortDateLabel(conflict.end, ev.end)}, ${conflict.timeEnd}`
  
    return `${conflict.name}: ${start} → ${end}`
  })

  return conflicts.join('\n')
}

// compare events
const compare = (evA, evB) => {
  const sA = evA.epoch
  const zA = evA.timezone

  const eB = temporal.add(evB.epoch, { minutes: evB.duration })
  const zB = evB.timezone

  // sA relative to eB, returns:
  // -1: before -> sA < eB
  //  0: equal  -> sA === eB
  //  1: after  -> sA > eB
  return temporal.compare(sA, eB, zA, zB) < 0
}

// an overlap happens when: startA < endB && startB < endA
export const overlap = (evA, evB) => compare(evA, evB) && compare(evB, evA)

/*
--- Case 1: ---
Event A:    █████           sA < eB
Event B:           █████    sB > eA

--- Case 2: ---
Event A:           █████    sA > eB
Event B:    █████           sB < eA

--- Case 3: ---
Event A:      █████         sA < eB
Event B:         █████      sB < eA

--- Case 4: ---
Event A:         █████      sA < eB
Event B:      █████         sB < eA

--- Case 5: ---
Event A:     █████████      sA < eB
Event B:       █████        sB < eA

--- Case 6: ---
Event A:       █████        sA < eB
Event B:     █████████      sB < eA
*/