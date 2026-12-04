import { Capacitor } from '@capacitor/core'
const isNative = Capacitor.isNativePlatform()

import { Filesystem, Directory, Encoding } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'

import { help } from './migrate.helpers'

// WEB
const web = (filename, content) => {
  const blob = new Blob([content], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

// CAPACITOR
const native = async (filename, content) => {
  try { 
    const result = await Filesystem.writeFile({
      path: filename,
      data: content,
      directory: Directory.Cache,  // app-private and permission-free
      encoding: Encoding.UTF8,
    })

    await Share.share({
      title: 'Gestão de Aulas - Backup Dados',
      text: 'Backup de todos os dados',
      url: result.uri,
      dialogTitle: 'Compartilhe o arquivo de backup',
    })
  }
  catch (err) { console.error('[migrate.write] Export data failed', err) }
}

export const exportJSON = async (data) => {
  const content = JSON.stringify(data, null, 2)
  if (!content) return

  const filename = `${help.fileDate()} - backup.json`
  
  if (isNative) native(filename, content)
  else web(filename, content)
}