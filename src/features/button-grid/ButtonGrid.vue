<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const props = defineProps<{
  buttonCount: number
  columns: number
  parameter: string
  resets?: string[]
  disabled?: boolean
}>()

const route = useRoute()
const router = useRouter()

const setSelection = (value: number) => {
  const updatedQuery = { ...route.query }
  if (props.resets) {
    props.resets.forEach((key) => {
      delete updatedQuery[key]
    })
  }

  router.push({
    query: {
      ...updatedQuery,
      [props.parameter]: value,
    },
  })
}

const gridClass = computed(() => {
  return props.columns === 3
    ? 'grid-cols-[repeat(3,_minmax(36px,36px))]'
    : 'grid-cols-[repeat(4,_minmax(36px,36px))]'
})

const current = computed(() => Number(route.query[props.parameter]))
const bgClass = computed(() => (props.disabled ? 'bg-gray-300' : 'bg-clover'))
const textClass = computed(() => (props.disabled ? 'text-black' : 'text-white'))
</script>
<template>
  <div class="inline-grid justify-start gap-3" :class="gridClass">
    <button
      v-for="i in buttonCount"
      :key="i"
      class="h-9 w-9 rounded bg-clover transition-all"
      :class="[bgClass, textClass, current === i ? 'border-4 border-pear' : '']"
      :disabled="props.disabled"
      @click="setSelection(i)"
    >
      {{ i }}
    </button>
  </div>
</template>
