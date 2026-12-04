import { dateISO } from '@/helpers/helpers.date'

const fileDate = () => dateISO()

const blobToBase64 = (blob) => new Promise((resolve) => {
  const reader = new FileReader()
  reader.onload = () => resolve(reader.result.split(',')[1])
  reader.readAsDataURL(blob)
})

export const help = { fileDate, blobToBase64 }