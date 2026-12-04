import { ref } from 'vue'
import { LocalNotifications } from '@capacitor/local-notifications'

export const permissionGranted = ref(false)

// Silent check for notifiction permission
export const checkPermission = async () => {
  const check = await LocalNotifications.checkPermissions() // {display: "granted"}
  permissionGranted.value = check.display === 'granted'
  return check.display === 'granted' // true or false
}

// Request user notification permission
export const requestPermission = async () => {
  const request = await LocalNotifications.requestPermissions()  // {display: "granted"}
  permissionGranted.value = request.display === 'granted'
  return request.display === 'granted'  // true or false
}

// Request notification permission -> returns true if granted
export const notificationPermission = async () => {
  const check = await checkPermission()
  if (check) return check

  const request = await requestPermission()
  return request
}