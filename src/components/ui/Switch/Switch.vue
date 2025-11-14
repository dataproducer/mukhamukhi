<script setup lang="ts">
import { SwitchRoot, SwitchThumb } from 'radix-vue'

const checked = defineModel<boolean>('checked', { default: false })
</script>

<template>
  <label class="inline-flex cursor-pointer items-center gap-1">
    <SwitchRoot
      v-model:checked="checked"
      class="relative h-5 w-9 border border-border rounded-full bg-background transition-colors data-[state=checked]:bg-clover dark:border-gray-500"
    >
      <SwitchThumb
        class="dark:border-gray-500 border border-border absolute left-[1px] top-[1px] block h-4 w-4 rounded-full bg-background shadow transition-transform data-[state=checked]:translate-x-[1rem]"
      />
    </SwitchRoot>
    <slot></slot>
  </label>
</template>
