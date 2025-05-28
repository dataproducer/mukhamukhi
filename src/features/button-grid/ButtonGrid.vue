<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const props = defineProps<{
  list: { label: string; id: number }[] | undefined
  columns: number
  parameter: string
  level: 'string' | 'pbu'
  resets?: string[]
  disabled?: boolean
  selected?: number
  customBehavior?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:selected', value: number): void
  (e: 'set-selection', value: number): void
}>()

const route = useRoute()
const router = useRouter()

// TODO: move the selection state from the route to the parent using v-model
const setSelection = (value: number) => {
  if (props.customBehavior) {
    emit('set-selection', value)
    return
  }
  const updatedParams = { ...route.params }
  if (props.resets) {
    props.resets.forEach((key) => {
      delete updatedParams[key + 'Id']
    })
  }
  if (route.params[props.parameter] === value.toString()) {
    delete updatedParams[props.parameter]
  } else {
    updatedParams[props.parameter] = value.toString()
  }

  router.push({ name: props.level, params: updatedParams, query: route.query })
}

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
      v-for="(item, index) in list"
      :key="item.id"
      class="h-9 w-9 rounded bg-clover transition-all"
      :class="[bgClass, textClass, current === item.id ? 'border-4 border-pear' : '']"
      :disabled="props.disabled"
      @click="setSelection(item.id)"
    >
      {{ index + 1 }}
    </button>
  </div>
</template>
