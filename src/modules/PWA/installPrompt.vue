<script setup>
import { onMounted } from "vue"
import { deferredPrompt, isInstalled, installButtonVisible, isIOS, installApp, hideInstallButton } from "@/modules/PWA/installPWA.js"

const install = () => {
  if (isIOS) return installApp()
  window.open('https://drive.google.com/drive/folders/16LCmE0Q461ba_Hxa7E1cPMQ7c21aAtQy?usp=sharing', '_blank', 'noopener,noreferrer')
}

onMounted(() => { 
  window.addEventListener("beforeinstallprompt", async (e) => {
    e.preventDefault() // Prevents the mini-infobar from appearing on mobile
    deferredPrompt.value = e
    installButtonVisible.value = true
  })

  window.addEventListener("appinstalled", () => {
    installButtonVisible.value = false
    isInstalled.value = true
  })
})
</script>

<template>
  <div v-if="installButtonVisible" class="installPrompt">
    <div class="installWrapper">
      <div class="pwaicon info"></div>
      <p>Instale este App para usar offline</p>
    </div>
    <div class="installWrapper">
      <div class="pwabtn" @click="install()">
        <div class="pwaicon install"></div>
        <span v-if="isIOS">INSTRUÇÕES</span>
        <span v-else>INSTALAR</span>
      </div>
      <div class="pwabtn" @click="hideInstallButton">DISPENSAR</div>
    </div>
  </div>
</template>

<style scoped>
.installPrompt, .installWrapper, .pwabtn{display:flex; flex-direction: row; align-items: center;}
.installPrompt, .installWrapper{gap: 10px}
.installPrompt{
  position: fixed; top: 15px; left: 50%; transform: translateX(-50%);
  padding: 6px 16px; border-radius: 4px;
  background: aliceblue;
  z-index: 1000;
}
.installPrompt *{color:#014361}
.pwabtn{ gap: 5px; padding: 5px 10px; color: currentColor; cursor: pointer }
.pwaicon{
  width: 22px; height: 22px;
  background-size: cover; background-position: center; background-repeat: no-repeat;
}
.pwaicon.install {background-image:url('PWAinstall.svg')}
.pwaicon.info {background-image:url('PWAinfo.svg')}
@media screen and (max-width: 992px) {
  .installPrompt{top: auto; bottom: 80px; padding: 6px 25px 15px; flex-direction: column; gap: 5px}
}
</style>