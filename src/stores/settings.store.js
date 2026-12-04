import { defineStore } from 'pinia'
import { ref, watch, toRaw } from 'vue'

// -- STORE SETUP --
const storageTitle = 'gestaoDeAulas-Settings'

const defaultSettings = {
  // user interface settings
  systemTheme: true, darkTheme: false, color: '#44289e',
  lang: 'pt-BR', currency: 'BRL', weekstart: 1,
  
  // agenda settings
  timezone: Temporal.Now.timeZoneId(),
  numberOfDays: 14, autoCreateEvents: true,
  autoFinishEvents: true, autoFinishOffset: 30,
  autoRemovePastEvents: false, removalGraceHours: 48,
  pauseAgenda: false,

  // content settings
  canceledOnReport: true, paymentsOnReport: false,
  advancedOptions: false,
  notifyBirthday: true, notBirthDayBefore: true,
  showEmptyStudentInPanorama: false, showPausedStudentInPanorama: true,

  // event defaults (time: minutes)
  cost: 50, duration: 60, variableCost: true,  // price definition
  chargeCancelation: false, freeCancelationBefore: 60, cancelationFee: 50,  // cancelation policy
  minutesBefore: 15, // notifications
}

export const useSettings = defineStore(storageTitle, () => {
  
  // --- STATE ---
  const settings = ref({ ...defaultSettings })

  // --- ACTIONS ---
  const saveStorage = () => localStorage.setItem(storageTitle, JSON.stringify(settings.value))

  const loadStorage = () => {
    try {
      const loadedSettings = JSON.parse(localStorage.getItem(storageTitle)) || {}
      return { ...defaultSettings, ...loadedSettings }
    }
    catch(error) {
      console.log('Error loading settings from localstorage', error)
      return { ...defaultSettings }
    }
  }
  
  const clearSettings = async () => {
    if(!settings.value) return
    
    localStorage.removeItem(storageTitle)
    settings.value = { ...defaultSettings }
  }

  const importSettings = (payload) => settings.value = { ...defaultSettings, ...payload }
  const exportSettings = () => toRaw(settings.value)

  // --- START-UP ---
  settings.value = loadStorage()

  // --- WATCH ---
  watch(settings, saveStorage, { deep: true })
  watch(() => settings.value.lang, (v) => document.documentElement.lang = v, { immediate: true })

  return { settings, importSettings, exportSettings, clearSettings }
})