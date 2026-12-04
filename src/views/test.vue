<script>
import { toastShow } from '@/modules/toast/toastShow'

const test = async (title, text, confirm, fn) => {
  console.log(' ------ ')
  const ok = await toastShow(title, text, confirm)

  console.log('ok', ok)
  if (ok === null) console.log('ok is null')

  if(!ok && ok !== null) {
    console.log('not confirmed')
    return
  }

  console.log('confirmed')
  if(fn) fn(title)
}

setTimeout(() => test('title 1', 'text 1', false), 500)
setTimeout(() => test('title 2', 'text 2', true ), 800)
setTimeout(() => test('title 3', 'text 3', true, (a) => console.log(a)), 12000)
</script>

<template>
  <p>Toast test</p>
</template>