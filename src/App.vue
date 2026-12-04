<script setup>
import Header from '@/components/header.vue'
import floatingMenu from '@/modules/floatingMenu/floating.menu.vue'
import toast from '@/modules/toast/toast.vue'
import installPrompt from '@/modules/PWA/installPrompt.vue'
import theme from '@/components/theme.vue'

import { computed, onMounted, onUnmounted } from 'vue'
import { RouterView } from 'vue-router'

import { useColor } from '@/composables/color'
import { usePWA, isWeb } from '@/modules/PWA/installPWA'
import { useGestures, transitionName } from '@/modules/gesture/gestureControl'
import { useRouter } from 'vue-router'
import { useAgendaStore } from '@/stores/agenda.store'
import { useNotifications } from '@/modules/notifications/notification.store'
import { useClockStore } from '@/stores/clock.store'

// npm i @vueuse/core
import { useScreenSafeArea } from '@vueuse/core'
const { top, right, bottom, left } = useScreenSafeArea()
const pad = computed(() => `${top} ${right} ${bottom} ${left}`)

onMounted(() => {
  useColor()
  usePWA()
  useGestures()
  useAgendaStore().init()
  useClockStore().init()
  useNotifications()
})

onUnmounted(() => {
  useAgendaStore().end()
  useClockStore().end()
})
</script>

<template>
  <Header />

  <Suspense>
  <div class="view-container" :style="{ padding: pad }">
    <router-view v-slot="{ Component }">
      <transition :name="transitionName">
        <component :is="Component" />
      </transition>
    </router-view>
  </div>
  </Suspense>
 
  <floatingMenu />
  <theme />

  <template v-if="isWeb">
    <installPrompt />
  </template>
  
  <toast />
</template>

<style>
.section{
  display: flex; flex-direction: column; align-items: center; gap: 25px;
  padding: 5em 3em 6em; border-radius: 6px; margin: 1em auto; width: calc(100% - 8em);
  margin: 0 auto;
  box-sizing: border-box;
}

@media screen and (max-width: 992px) {  .section{ width: calc(100% - 60px); padding: 5em 0 6em} }

.view-container { position: relative; flex: 1; overflow: hidden; display: flex }

.slide-left-enter-active, .slide-right-enter-active {position:relative; z-index:2}
.slide-left-leave-active, .slide-right-leave-active {position:absolute; z-index:1}

.slide-left-enter-from, .slide-right-leave-to {transform:translateX(100%)}
.slide-left-leave-to,   .slide-right-enter-from {transform:translateX(-100%)}

.slide-left-enter-to,  .slide-left-leave-from,
.slide-right-enter-to, .slide-right-leave-from {transform:translateX(0)}

.slide-left-enter-from, .slide-right-enter-from,
.slide-left-leave-to,   .slide-right-leave-to{opacity:0}
</style>