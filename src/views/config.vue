<script setup>
import inputToggle from '@/components/inputs/input.toggle.vue'
import inputHelp   from '@/components/inputs/input.help.vue'
// import inputSelect from '@/components/inputs/input.help.select.vue'

import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

import { toastShow } from '@/modules/toast/toastShow'
import { isMob } from '@/modules/gesture/gestureControl'
import { isInstalled, isIOS, isWeb, installApp } from "@/modules/PWA/installPWA.js"
import { permissionGranted, checkPermission } from '@/modules/notifications/notification.permission'

// import { regional } from '@/helpers/helpers.main'
import { currency } from '@/helpers/helpers.text'
import { formatDuration } from '@/helpers/helpers.time'
import { longWeekdays } from '@/helpers/helpers.week'
import { migrate } from '@/data/migrate.main'

import { useSettings  } from '@/stores/settings.store'
import { useAgendaStore } from '@/stores/agenda.store'

// STORE INITIATION
const router = useRouter()
const settings = useSettings().settings
const agendaStore = useAgendaStore()

// LOCAL STATE
const fileInput = ref(null)

// 0: Saturday, 1: Sunday, 2: Monday
const weekstarts = (() => {
  const days = {}
  longWeekdays.forEach(w => days[w.value] = w.label)
  return days
})()

// METHODS
const copyToClipboard = async () => {
  try {
    await navigator.clipboard.writeText('c8a13647-4a71-44b1-967a-259079645ace')
    toastShow('Copiado!',"Chave Pix copiada para a área de transferência")
  } catch (err) {("Failure: " + err)}
}

const importAction = (ev) => {
  migrate.importData(ev, () => {
    agendaStore.scheduleGenerate()
    agendaStore.init()
    router.push('/agenda')
  })
}

const install = () => {
  if (isIOS) return installApp()
  window.open('https://drive.google.com/drive/folders/16LCmE0Q461ba_Hxa7E1cPMQ7c21aAtQy?usp=sharing', '_blank', 'noopener,noreferrer')
}

// HOOKS
onMounted(() => checkPermission())
</script>

<template>
  <div class="section">

    <div class="flexContainer mw500" style="max-width: 500px">
      <h2>Configurações</h2>
      <p class="tac">Fique a vontade para ajustar as configurações abaixo conforme as suas necessidades</p>
    </div>
    <hr/>

    <div class="flexContainer mw500">
      <h3>Geral</h3>

      <!-- <inputSelect v-model="settings.lang" :opts="regional.languages" ph="Idioma">
        <template #title>Idioma de exibição</template>
        <template #helpText>Será utilizado o idioma {{ regional.languages[settings.lang] }}</template>
      </inputSelect>

      <inputSelect v-model="settings.currency" :opts="regional.currencies" ph="Moeda">
        <template #title>Moeda de exibição</template>
        <template #helpText>Será usada a moeda {{ regional.currencies[settings.currency] }}</template>
      </inputSelect>

      <inputSelect v-model="settings.timezone" :opts="regional.timezones" ph="Fuso horário">
        <template #title>Fuso horário de exibição</template>
        <template #helpText>Será usada o fuso horário {{ regional.timezones[settings.timezone] }}</template>
      </inputSelect> -->

      <inputToggle v-model="settings.systemTheme">
        <template #title>Cores definidas pelo sistema</template>
        <template #helpText>As cores do aplicativo {{settings.systemTheme ? '' : 'não '}}seguem as configurações do sistema operacional</template>
      </inputToggle>

      <inputToggle v-if="!settings.systemTheme" v-model="settings.darkTheme">
        <template #title>Modo escuro</template>
        <template #helpText>Usar o modo {{settings.darkTheme ? 'escuro' : 'claro'}} para o aplicativo</template>
      </inputToggle>

      <inputHelp id="color" type="color" v-model.number="settings.color">
        <template #title>Cor preferida</template>
        <template #helpText>Escola a cor utilizada na interface do aplicativo, sinta-se a vontade para customizar</template>
      </inputHelp>
    </div>
    <hr/>

    <div class="flexContainer mw500">
      <h3>Notificações</h3>
      <p v-if="isMob && isWeb" class="tac">
        Para receber notificações em um celular ou tablet, é necessário instalar o app nativo para
        <a target="_blank" href="https://drive.google.com/file/d/1ExAxy8egcl-Quu_qVxhrDHIRu77Hd8jG/view?usp=sharing">Android</a>
        <!-- ou <a target="_blank" href="https://drive.google.com/file/d/1IL5eVcVKXdgWr7_GKEhVoMd0VcCQ_hIv/view?usp=sharing">iPhone</a> -->
      </p>

      <inputToggle v-model="permissionGranted" style="pointer-events: none">
        <template #title>Permitir notificações</template>
        <template #helpText>{{ permissionGranted ? 'O envio de notificações está permitido. Para desativar' : 'Para permitir' }}, por favor, abra as configurações do seu dispositivo</template>
      </inputToggle>

      <inputHelp v-if="permissionGranted" id="minutesBefore" ph="Minutos" :numberDefs="{min: 0, max: 120, step: 5}" v-model.number="settings.minutesBefore">
        <template #title>Período de envio de notificações</template>
        <template #helpText>
          Se permitido, notificações serão enviadas por padrão {{settings.minutesBefore
            ? `com ${formatDuration(settings.minutesBefore * 60)} de antecedência`
            : 'no horário de cada aula'}}
        </template>
      </inputHelp>

      <inputToggle v-if="permissionGranted" v-model="settings.notifyBirthday">
        <template #title>Notificar aniversários</template>
        <template #helpText>Notificações {{ settings.notifyBirthday ? '' : 'não ' }}dos aniversários de cada aluno serão enviadas</template>
      </inputToggle>

      <inputToggle v-if="permissionGranted && settings.notifyBirthday" v-model="settings.notBirthDayBefore">
        <template #title>Aniversários no dia anterior</template>
        <template #helpText>Notificações de aniversários serão enviadas às 9 horas da manhã do dia {{ settings.notBirthDayBefore ? 'anterior ao' : 'do' }} aniversário</template>
      </inputToggle>

    </div>
    <hr/>

    <div class="flexContainer mw500">
      <h3>Agenda</h3>
      <inputHelp id="daysAgenda" ph="Dias" :numberDefs="{min: 0, step: 1}" v-model.number="settings.numberOfDays">
        <template #title>Dias na agenda</template>
        <template #helpText>
          {{ settings.numberOfDays
            ? `Serão exibidos ${settings.numberOfDays} dia${settings.numberOfDays==1?'':'s'} futuros na agenda`
            : 'Apenas o dia de hoje será exibido na agenda'}}
        </template>
      </inputHelp>

      <!-- <inputSelect v-model="settings.weekstart" :opts="weekstarts" ph="Dia de início da semana">
        <template #title>Dia de início da semana</template>
        <template #helpText>{{ weekstarts[settings.weekstart] }} será usado como dia de início da semana</template>
      </inputSelect> -->

      <inputToggle v-model="settings.autoCreateEvents">
        <template #title>Criar agendamentos recorrentes</template>
        <template #helpText>
          Aulas semanais {{ settings.autoCreateEvents?'':'não ' }} 
          serão criadas automaticamente considerando o horário de cada aluno - você ainda poderá editar, cancelar e adicionar aulas manualmente
        </template>
      </inputToggle>

      <inputToggle v-model="settings.autoFinishEvents">
        <template #title>Finalizar aulas automaticamente</template>
        <template #helpText>
          Aulas agendadas {{ settings.autoFinishEvents?'':'não ' }}
          serão automaticamente marcadas como aulas dadas quando sua respectiva data chegar
        </template>
      </inputToggle>

      <inputHelp id="autoFinish" ph="Minutos" :numberDefs="{min: 0, max: 120, step: 5}" v-model.number="settings.autoFinishOffset">
        <template #title>Período de finalização</template>
        <template #helpText>
          As aulas serão automaticamente marcadas como aulas dadas 
          {{ settings.autoFinishOffset ? `${formatDuration(settings.autoFinishOffset * 60)} após o` : 'no' }}
           horário agendado de cada aula
        </template>
      </inputHelp>

      <inputToggle v-if="!settings.autoFinishEvents" v-model="settings.autoRemovePastEvents">
        <template #title>Remover aulas automaticamente</template>
        <template #helpText>
          Aulas passadas agendadas (não finalizadas manualmente) serão 
          {{ settings.autoRemovePastEvents
            ? `removidas automaticamente da agenda ${formatDuration(settings.removalGraceHours * 60 * 60)} após seu horário`
            : 'mantidas indefinidamente na agenda - você ainda poderá remove-las manualmente' }} 
        </template>
      </inputToggle>
    </div>
    <hr/>

    <div class="flexContainer mw500">
      <h3 class="mb0">Aulas</h3>
      <p class="tac w100">As configurações a seguir tem efeitos apenas na criação de novos alunos</p>

      <inputToggle v-model="settings.variableCost">
        <template #title>Valor unitário {{settings.variableCost?'variável':'fixo'}}</template>
        <template #helpText>
          O valor de cada aula {{settings.variableCost?'':'in'}}
          depende da respectiva duração, ou seja, elas tem valor {{settings.variableCost?'variável':'fixo'}}
        </template>
      </inputToggle>

      <inputHelp id="duration" ph="Minutos" :numberDefs="{min: 5, step: 5}" v-model.number="settings.duration">
        <template #title>Duração das aulas</template>
        <template #helpText>
          As aulas terão {{ formatDuration(settings.duration * 60) }} de duração padrão, caso não especificado individualmente em cada evento
        </template>
      </inputHelp>

      <inputHelp id="cost" :ph="`${currency(0).slice(0,2)}${settings.variableCost?'/h':''}`" :numberDefs="{min: 0, step: .5}" v-model.number="settings.cost">
        <template #title>Valor das aulas</template>
        <template #helpText>
          O valor {{settings.variableCost ? 'hora' : 'da'}} aula de {{ currency(settings.cost) }} será utilizado como padrão
        </template>
      </inputHelp>

      <inputToggle v-model="settings.advancedOptions">
        <template #title>Mostrar opções avançadas</template>
        <template #helpText>Permite controlar a política de precificação e a política de cancelamento individualmente para cada aula</template>
      </inputToggle>
    </div>
    <hr/>

    <div class="flexContainer mw500">
      <h3 class="mb0">Política de cancelamento</h3>
      <p class="tac w100">As configurações a seguir tem efeitos apenas na criação de novos alunos</p>

      <inputToggle v-model="settings.chargeCancelations">
        <template #title>Cancelamentos {{ settings.chargeCancelations?'cobrados':'gratuitos' }}</template>
        <template #helpText>
          Aulas canceladas {{ settings.chargeCancelations ? 'serão cobradas conforme o período de gratuidade e a taxa de cancelamento abaixo' : 'não serão cobradas' }} por padrão
          </template>
      </inputToggle>

      <inputHelp id="freeBefore" :if="settings.chargeCancelations" ph="Minutos" :numberDefs="{min: 0, step: 5}" v-model.number="settings.freeCancelationBefore">
        <template #title>Período de gratuidade</template>
        <template #helpText>
          Não serão cobrados cancelamentos que ocorram {{ settings.freeCancelationBefore ? `com no mínimo ${formatDuration(settings.freeCancelationBefore * 60)} de antecedência` : 'até o horário da aula' }} por padrão
        </template>
      </inputHelp>

      <inputHelp id="cancelFee" :if="settings.chargeCancelations" ph="%" :numberDefs="{min: 0, max: 200, step: 5}" v-model.number="settings.cancelationFee">
        <template #title>Taxa de cancelamento</template>
        <template #helpText>
          {{settings.cancelationFee
            ? `Cancelamentos que ocorram após o período de gratuidade, serão cobrados em ${settings.cancelationFee}% do valor da aula`
            : 'Cancelamentos são gratuitos'}} por padrão
        </template>
      </inputHelp>
    </div>
    <hr/>

    <div class="flexContainer mw500">
      <h3 class="mb0">Panorama e relatórios</h3>

      <inputToggle v-model="settings.showPausedStudentInPanorama">
        <template #title>Exibir alunos pausados</template>
        <template #helpText>Alunos pausados {{ settings.showPausedStudentInPanorama ? '' : 'não ' }} serão exibidos no panorama</template>
      </inputToggle>

      <inputToggle v-model="settings.showEmptyStudentInPanorama">
        <template #title>Exibir alunos sem dados</template>
        <template #helpText>Alunos sem dados {{ settings.showEmptyStudentInPanorama ? '' : 'não ' }} serão exibidos no panorama</template>
      </inputToggle>

      <inputToggle v-model="settings.canceledOnReport">
        <template #title>Exibir aulas canceladas</template>
        <template #helpText>Aulas canceladas {{ settings.canceledOnReport ? '' : 'não ' }} serão exibidas nos relatórios</template>
      </inputToggle>

      <inputToggle v-model="settings.paymentsOnReport">
        <template #title>Exibir pagamentos</template>
        <template #helpText>Pagamentos {{ settings.paymentsOnReport ? '' : 'não ' }} serão exibidos nos relatórios</template>
      </inputToggle>

    </div>
    <hr/>

    <div class="flexContainer mw500">
      <h3>Exportar tabelas</h3>
      <p class="justify">Utilize a opção a seguir para exportar todos os dados para uma planilha que pode ser aberta utilizando Google Sheets, Microsoft Excel ou outro aplicativo de sua preferência</p>
      <button @click="migrate.exportTable()">Exportar tabelas</button>
    </div>
    <hr/>

    <div class="flexContainer mw500">
      <h3>Gerenciar dados</h3>
      <p class="justify">Todos os dados são armazenados <b>apenas neste dispositivo</b>, nada é armazenado online ou em outro dispositivo</p>
      <p class="justify">Use as opções <b>importar</b> e <b>exportar</b> para transferir seus dados entre dispositivos</p>
      <p class="justify mb">Para exluir todos os dados, utilize o botão <b>apagar</b>, esses <b>não</b> poderão ser recuperados</p>

      <button @click="migrate.exportData()">Exportar dados</button>
      <input type="file" ref="fileInput" style="display:none" @change="importAction($event)" accept=".json" />
      <button @click="fileInput.click()">Importar dados</button>
      <button @click="migrate.clearStorage()">Apagar dados</button>
    </div>
    <hr/>

    <div class="flexContainer mw500">
      <h3>Sobre o aplicativo</h3>
      <p class="justify">Este aplicativo é desenvolvido de forma independente e é disponibilizado gratuitamente</p>

      <template v-if="!isInstalled && isWeb">
        <p class="justify">Você pode utilizar esse aplicativo offline, para isso instale-o no seu celular, tablet ou computador</p>
        <p class="justify" v-if="isIOS">Para instalar, clique em "Compartilhamento" e depois em "Adicionar à tela inicial"</p>
        <button v-else @click="install()">Instalar App</button>
      </template>

      <div class="flexContainer mw500">
        <p class="justify">Se quiser apoiar o criador deste aplicativo, faça uma doação por Pix :)</p>
        <button @click="copyToClipboard()">Copiar Chave Pix</button>
      </div>
      <hr/>

      <p class="justify">v2.0.0 - 2026.12.09</p>
    </div>
    
  </div>
</template>

<style>
.mw500 {max-width:500px}

span p{ margin: .5em 0; font-weight: normal; user-select: none }
span p.title { font-weight: bold; line-height: 1.1em }
span p.helpText { opacity: .9 }

span p, span p.helpText { font-size: 1em; }

input[type="color"]{ border:0; padding: 0; width: 2.5em; height: 2.5em; cursor: pointer; }
p.justify{text-align: justify; margin: .5em}
p.justify.mb{margin-bottom: 2em}
</style>

<style scoped>
hr{width:80%; max-width:450px; margin:25px auto}
.section{gap:.8em}
</style>