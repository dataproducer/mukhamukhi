import { provide, inject, type Ref } from 'vue'

export function provideLoadingState(isLoading: Ref<boolean>) {
  provide('loadingState', isLoading)
}

export function useLoadingState() {
  const isLoading = inject<Ref<boolean>>('loadingState') // Inject the loading state
  if (!isLoading) {
    throw new Error('No loading state provided. Did you forget to call provideLoadingState()?')
  }
  return isLoading
}
