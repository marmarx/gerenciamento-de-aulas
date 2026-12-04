import { Capacitor } from '@capacitor/core'
const isNative = Capacitor.isNativePlatform()

import * as XLSX from 'xlsx'
import { Filesystem, Directory } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'

import { prepareTables } from './migrate.prepare'

import { help } from './migrate.helpers'
import { findWeekday } from '@/helpers/helpers.week'

// CAPACITOR
const nativeXLSX = async (workbook, filename) => {
  const wbout = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' })
  const blob = new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  const base64 = await help.blobToBase64(blob)

  try {
    const result = await Filesystem.writeFile({
      path: filename,
      data: base64,
      directory: Directory.Cache,
    })
    await Share.share({
      title: 'Gestão de Aulas - Dados Exportados',
      text: 'Dados exportados em formato Excel',
      url: result.uri,
      dialogTitle: 'Compartilhe a planilha exportada',
    })
  }
  catch (err) { console.error('[migrate.xlsx] Export table failed:', err) }
}


export const exportXLSX = async (data) => {
  const preparedData = prepareTables(data)

  const workbook = XLSX.utils.book_new()
  const filename = `${help.fileDate()} - backup.xlsx`

  // Create one sheet per dataset
  for (const [key, value] of Object.entries(preparedData)) {
    if (!Array.isArray(value) || value.length === 0 || key === 'config') continue

    // Preprocess rows to handle arrays of objects
    const transformed = value.map(obj => {
      const newObj = {}
      for (const [prop, cell] of Object.entries(obj)) {
        if (Array.isArray(cell) && cell.every(item => typeof item === "object")) {

          // Join nested object values as in TSV
          newObj[prop] = cell
            .map((item, key) => {
              if ("weekDay" in item && "timeDay" in item) {
                const wd = findWeekday(item.weekDay)
                if (typeof item.weekDay === 'number') return `${wd?.label || ''} ${item.timeDay}`
                return null
              }
              return Object.values(item).join(" ")
            })
            .filter(Boolean).join(", ")
            
        }
        else newObj[prop] = cell ?? "" // fallback to empty string
      }
      return newObj
    })

    const sheet = XLSX.utils.json_to_sheet(transformed)
    XLSX.utils.book_append_sheet(workbook, sheet, key.slice(0, 31))
  }

  if (isNative) nativeXLSX(workbook, filename)
  else XLSX.writeFile(workbook, filename)  
}