import { getCurrentInstance, computed } from 'vue'

export function useExplicitProps<T extends Record<string, unknown>>(propNames: (keyof T)[]) {
  const instance = getCurrentInstance()

  const propsStatus = computed(() =>
    propNames.reduce(
      (acc, propName) => {
        acc[propName] = instance?.vnode.props?.hasOwnProperty(propName) || false
        return acc
      },
      {} as Record<keyof T, boolean>,
    ),
  )

  return { propsStatus }
}
