import { Filesystem } from '@capacitor/filesystem'
import { FilePicker } from '@capawesome/capacitor-file-picker'

// Web version
const web = (event, onDone) => {
  const file = event.target.files[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = () => {
    const json = JSON.parse(reader.result)
    if (typeof onDone === 'function') onDone(json)
  }
  reader.readAsText(file)
}

// Native version (Capacitor)
const native = async (onDone) => {
  try {
    const result = await FilePicker.pickFiles({
      types: ['application/json'],
      presentationStyle: 'fullscreen',
      multiple: false,
      // ensures readable copy - access to downloads throught cache - no permission required
      copyToCacheDirectory: true,
    })

    if (!result?.files?.length) return
    const file = result.files[0]
    const { data: fileData } = await Filesystem.readFile({ path: file.path })

    // let jsonText
    // try {
      //   jsonText = JSON.parse(fileData) // works if plain JSON
      // } catch {
        //   const decoded = decodeURIComponent(escape(atob(fileData)))
        //   jsonText = JSON.parse(decoded) // works if Base64
        // }
        
    // Try parsing directly first, else decode Base64
    let jsonText
    try {
      jsonText = JSON.parse(fileData) // works if plain JSON string
    } catch {
      // Decode Base64 safely using standard TextDecoder and Uint8Array
      const binaryString = atob(fileData)
      const bytes = new Uint8Array(binaryString.length)
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i)
      }
      const decoded = new TextDecoder('utf-8').decode(bytes)
      jsonText = JSON.parse(decoded)
    }

    if (typeof onDone === 'function') onDone(jsonText)
  }

  catch (err) { console.error('[migrate.read] Import data failed', err) }
}

export const readFile = async (evOrOnDone, maybeOnDone = null) => {
  // Web call: file input event + callback
  if (maybeOnDone) web(evOrOnDone, maybeOnDone)

  // Native call: only callback passed
  if (typeof evOrOnDone === 'function') native(evOrOnDone)
}