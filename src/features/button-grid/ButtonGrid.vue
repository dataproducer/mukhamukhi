<script setup lang="ts">
import { computed } from 'vue'

const modelValue = defineModel<number | undefined>()
const emit = defineEmits(['button-clicked'])

const setSelection = (value: number) => {
  if (props.disabled) return

  // Emit the clicked button's value
  emit('button-clicked', value)
}

const props = defineProps<{
  list: { label: string; id: number }[] | undefined
  columns: number
  disabled?: boolean
}>()

const gridClass = computed(() => {
  return props.columns === 3
    ? 'grid-cols-[repeat(3,_minmax(36px,36px))]'
    : 'grid-cols-[repeat(4,_minmax(36px,36px))]'
})

const bgClass = computed(() => (props.disabled ? 'bg-gray-300' : 'bg-clover'))
const textClass = computed(() => (props.disabled ? 'text-black' : 'text-white'))
</script>
<template>
  <div class="inline-grid justify-start gap-3" :class="gridClass">
    <button
      v-for="(item, index) in list"
      :key="item.id"
      class="h-9 w-9 rounded bg-clover transition-all"
      :class="[bgClass, textClass, modelValue === item.id ? 'border-4 border-pear' : '']"
      :disabled="props.disabled"
      @click="setSelection(item.id)"
    >
      {{ index + 1 }}
    </button>
  </div>
</template>
