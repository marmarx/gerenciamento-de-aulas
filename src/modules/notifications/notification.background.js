import { BackgroundRunner } from '@capacitor/background-runner'

export const RUNNER_LABEL = 'io.github.marmarx.aulasparticulares.backgroundrunner'
export const RUNNER_EVENT = 'syncNotifications'

export const initBackgroundRunner = async () => {
  try {
    const permissions = await BackgroundRunner.requestPermissions({
      apis: ['notifications']
    })

    if (permissions?.notifications !== 'granted') {
      console.warn('[BackgroundRunner] Notification permission not granted')
      return false
    }

    // Optional immediate run so upcoming notifications are synced right away
    await BackgroundRunner.dispatchEvent({
      label: RUNNER_LABEL,
      event: RUNNER_EVENT,
      details: {}
    })

    console.log('[Notification.Background] Runner initialized')
    return true
  } catch (err) {
    console.error('[Notification.Background] Initialization failed:', err)
    return false
  }
}