import { toRaw } from "vue"

export const save = (data, callback) => {
  const rawData = toRaw(data)
  const payload = JSON.parse(JSON.stringify(rawData))
  callback(payload)
}