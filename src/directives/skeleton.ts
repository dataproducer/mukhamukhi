import type { Directive } from 'vue'

const addSkeleton = (el: HTMLElement) => {
  el.classList.add('bg-gray-200', 'animate-pulse', 'skeleton-contents')
  el.setAttribute('aria-busy', 'true')
}

const removeSkeleton = (el: HTMLElement) => {
  el.classList.remove('bg-gray-200', 'animate-pulse', 'skeleton-contents')
  el.removeAttribute('aria-busy')
}

export const vSkeleton: Directive<HTMLElement, boolean | undefined> = {
  mounted(el, binding) {
    if (binding.value) addSkeleton(el)
  },
  updated(el, binding) {
    const was = Boolean(binding.oldValue)
    const is = Boolean(binding.value)
    if (is && !was) addSkeleton(el)
    if (!is && was) removeSkeleton(el)
  },
  unmounted(el) {
    removeSkeleton(el)
  },
}

export default vSkeleton

