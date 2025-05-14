<script setup lang="ts">
import { computed } from 'vue'

const model = defineModel<boolean | (string | number | undefined)[]>()
const props = defineProps<{
  value?: number | string
  bgColor?: string
}>()

const emit = defineEmits<{
  (e: 'change', value: boolean): void
}>()

const isChecked = computed(() => {
  if (Array.isArray(model.value)) {
    return model.value.includes(props.value)
  }
  return !!model.value
})

const toggle = () => {
  if (Array.isArray(model.value)) {
    const index = model.value.indexOf(props.value)
    if (index === -1) {
      model.value.push(props.value)
      emit('change', true)
    } else {
      model.value.splice(index, 1)
      emit('change', false)
    }
  } else {
    model.value = !model.value
    emit('change', model.value)
  }
}
</script>

<template>
  <button @click="toggle" class="flex items-center gap-2 border-none bg-transparent">
    <div
      class="h-4 w-4 rounded-md"
      :class="isChecked ? 'text-white bg-primary' : 'bg-gray-200'"
      :style="isChecked && props.bgColor ? { backgroundColor: props.bgColor } : {}"
    >
      <CheckIcon v-if="isChecked" class="pointer-events-none" />
    </div>
    <div>
      <slot />
    </div>
  </button>
</template>
