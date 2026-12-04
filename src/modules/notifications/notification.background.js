import { BackgroundRunner } from '@capacitor/background-runner'

export const initBackgroundRunner = async () => {
  try {
    // 1. Request background execution permissions
    const permissions = await BackgroundRunner.requestPermissions({
      apis: ['notifications', 'geolocation']
    })

    if (permissions.display !== 'granted') {
      console.warn('[BackgroundRunner] Permission not granted')
      return
    }

    // 2. Register periodic task execution
    // iOS manages background fetch timing automatically; Android will respect interval
    await BackgroundRunner.schedule({
      label: 'syncNotifications',
      interval: 30, // Suggested interval in minutes (OS determines exact execution)
      repeating: true
    })

    console.log('[Notification.Background] Scheduled successfully')
  } catch (err) {
    console.error('[Notification.Background] Initialization failed:', err)
  }
}