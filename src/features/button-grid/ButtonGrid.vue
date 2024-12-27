<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const props = defineProps<{
  list: { label: string; id: number }[] | undefined
  columns: number
  parameter: string
  resets?: string[]
  disabled?: boolean
  selected?: number
}>()

const route = useRoute()
const router = useRouter()

const setSelection = (value: number) => {
  const updatedParams = { ...route.params }
  console.log({ ...updatedParams })
  console.log(props.resets)
  if (props.resets) {
    props.resets.forEach((key) => {
      delete updatedParams[key + 'Id']
    })
  }
  console.log({ ...updatedParams })
  if (route.params[props.parameter] === value.toString()) {
    delete updatedParams[props.parameter]
  } else {
    updatedParams[props.parameter] = value.toString()
  }
  const path =
    '/analysis/' +
    Object.keys(updatedParams)
      .map((key) => updatedParams[key])
      .join('/')

  router.push(path)
}
// watch(
//   () => props.selected,
//   (value) => {
//     if (value) {
//       setSelection(value)
//     }
//   },
// )

const gridClass = computed(() => {
  return props.columns === 3
    ? 'grid-cols-[repeat(3,_minmax(36px,36px))]'
    : 'grid-cols-[repeat(4,_minmax(36px,36px))]'
})

const current = computed(() => Number(route.params[props.parameter]))
const bgClass = computed(() => (props.disabled ? 'bg-gray-300' : 'bg-clover'))
const textClass = computed(() => (props.disabled ? 'text-black' : 'text-white'))
</script>
<template>
  <div class="inline-grid justify-start gap-3" :class="gridClass">
    <button
      v-for="item in list"
      :key="item.id"
      class="h-9 w-9 rounded bg-clover transition-all"
      :class="[bgClass, textClass, current === item.id ? 'border-4 border-pear' : '']"
      :disabled="props.disabled"
      @click="setSelection(item.id)"
    >
      {{ item.id }}
    </button>
  </div>
</template>
