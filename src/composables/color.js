import { watch } from 'vue'
import { useSettings } from '@/stores/settings.store'

export const useColor = () => {
  const settings = useSettings().settings

  const applyColor = (color) =>
    document.documentElement.style.setProperty('--user-color', color)

  watch(() => settings.color, applyColor, { immediate: true, deep: true })
}