import { ref, watchEffect } from 'vue'

// const isDark = ref(
//   localStorage.getItem('theme') === 'dark' ||
//     window.matchMedia('(prefers-color-scheme: dark)').matches,
// )
const isDark = ref(localStorage.getItem('theme') === 'dark')

const setDarkMode = (enabled: boolean) => {
  isDark.value = enabled
  document.documentElement.classList.toggle('dark', enabled)
  localStorage.setItem('theme', enabled ? 'dark' : 'light')
}

const toggleDarkMode = () => {
  setDarkMode(!isDark.value)
}

// Ensure class is set on app load
watchEffect(() => {
  if (isDark.value) {
    document.documentElement.classList.add('dark')
  } else {
    document.documentElement.classList.remove('dark')
  }
})

export function useDarkMode() {
  return { isDark, setDarkMode, toggleDarkMode }
}
