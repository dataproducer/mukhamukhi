<script setup lang="ts">
import { ref } from 'vue'
import { SwitchRoot, SwitchThumb } from 'radix-vue'

const checked = defineModel<boolean>('checked', { default: false })
</script>

<template>
  <label class="inline-flex cursor-pointer items-center gap-1">
    <SwitchRoot
      v-model:checked="checked"
      class="relative h-5 w-9 rounded-full bg-gray-200 transition-colors data-[state=checked]:bg-clover"
    >
      <SwitchThumb
        class="absolute left-0.5 top-0.5 block h-4 w-4 rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-[1rem]"
      />
    </SwitchRoot>
    <slot></slot>
  </label>
</template>
