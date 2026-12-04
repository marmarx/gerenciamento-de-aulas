import { db } from '@/db/db.definition'

export const getCandidates = async (end) => 
  await db.events
    .where('epoch')
    .below(end)
    .toArray()