import { ref, onScopeDispose } from "vue"
import { liveQuery } from "dexie"

export const live = (fn, initial = []) => {
  const data = ref(initial)

  const subscription = liveQuery(fn).subscribe({
    next: (value) => { data.value = value },
    error: (err) => console.error("LiveQuery error:", err),
  })

  // Clean up Dexie liveQuery subscription when scope is disposed
  onScopeDispose(() => subscription.unsubscribe(), { failSilently: true })

  // data.unsubscribe = () => subscription.unsubscribe()
  return data
}