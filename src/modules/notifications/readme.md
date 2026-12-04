# Notifications Scheduler
v1.0 - 2026.10.07

## A Capacitor + Vue module
This is a module to schedule notifications automatically on Android and iOS apps created using Capacitor + Vue.
Please find below step-by-step instructions.


### 1. Install dependencies
Be sure to add the following dependencies to your profject at package.json and install any missing.

```javascript
{
  // ...
  "dependencies": {
    "@capacitor/core": "^8.2.0",
    "@capacitor/browser": "^7.0.2",
    "@capacitor/local-notifications": "^7.0.3",
    "@capacitor/background-runner": "^3.0.0",
    "@capacitor/app": "^7.1.0",
    "dexie": "^4.3.0",
    "vue": "^3.5.13",
    "pinia": "^2.3.1",
    "vue-router": "^4.5.0",
    "register-service-worker": "^1.7.2",
  }
}
```


### 2. Update vite.config.js
Using the code shown below, update your app's vite.config.js.

```javascript
import { defineConfig } from 'vite'
import vue from '@vitejs.plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        // Multi-entry point for the background worker script
        'runner': resolve(__dirname, 'src/workers/runner.js')
      },
      output: {
        // Keeps runner filename clean and predictable without hashes
        entryFileNames: (chunkInfo) => {
          return chunkInfo.name === 'runner' ? 'workers/runner.js' : 'assets/[name]-[hash].js'
        }
      }
    }
  }
})
```


### 3. Add permissions to Android
Open AndroidManifest.xml at @/android/app/src/main/AndroidManifest.xml and add the following permissions:

```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <!-- Permissions -->
    <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />
    <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />
    <uses-permission android:name="android.permission.USE_EXACT_ALARM" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.INTERNET" />

    <aplication>
    (...)
    </application>
</manifest>
```


### 4. Add permissions to iOS
Open Info.plist at @/ios/App/App/Info.plist and add the following permissions:

```xml
<key>UIBackgroundModes</key>
<array>
  <string>fetch</string>
  <string>processing</string>
</array>
<key>BGTaskSchedulerPermittedIdentifiers</key>
<array>
  <string>com.example.app.backgroundrunner</string>
</array>
```


### 5. Locate runner.js
This module relies on a background runner to update notifications, it triggers whenever a notification is sent.
Please move the runner.js file to the following folder: '@/src/worker'


### 6. Set up notification actions at notifications.config.js
Notifications actions are used to define buttons and their handlers for notifications.
The example below, creates a set of buttons named 'event_actions_full' and defines handlers for the 'student' button.

```javascript
export const initNotificationConfig = () => {
  defineActionType('event_actions_full', [
    { id: 'student',  title: 'Aluno' },
    { id: 'maps',     title: 'Map' },
    { id: 'whatsapp', title: 'Whatsapp' }
  ])
  // Other button sets...

  defineActionHandler('student', async (notif) => {
    if (notif.extra?.studentId) {
      useStudents().selectedId = notif.extra.studentId
      router.push('/aluno')
    } else {
      toastRoute('Aluno não encontrado')
    }
  })
}
```


### 7. Set up data watchers at notifications.startup.js
Vue watchers are used to keep track of data changes and create, update and remove notifications automatically.
Please note that the entry data set must be reactive, when using IndexedDB or Dexie, subscribe to live data changes.

```javascript
import { eventsRef } from '@/stores/data.store'

notifications.setupWatcher(
  eventsRef, 
  'events', 
  ['date', 'time', 'title'], // Strings matching object keys
  (event) => ({              // Optional transformer to map to notification schema
    id: event.id,
    title: 'Upcoming Class',
    body: event.title,
    date: event.date,
    time: event.time,
    action: event.address ? 'event_actions_full' : 'event_actions_no_map',
    extra: { eventId: event.id, address: event?.address || '' }
  })
)
```


### 8. Boot up the module
On your App.vue, boot up notifications:

```javascript
import { useNotifications } from '@/modules/notifications/notification.store'

useNotifications()
```


### Optional. Use the provided variables/functions in your code
- permissionGranted is a reactive variable (true or false) that tracks whether or not notifications have been permited by the user
- checkPermission() is a function that silently checks whether or not permission has been granted, updating permissionGranted
- notificationPermission() will first silently check and then actively request permission if not granted, updating permissionGranted

```vue
<setup script>
import { onMounted } from 'vue'
import { permissionGranted, checkPermission } from '@/modules/notifications/notification.permission'

onMounted(() => checkPermission())
</setup>

<template>
  <p>Notification permission has {{ permissionGranted ? ' ' : 'not '}}been granted!</p>
</template>
```