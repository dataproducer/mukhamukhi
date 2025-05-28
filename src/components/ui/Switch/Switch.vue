<script setup lang="ts">
import { ref } from 'vue'
import { SwitchRoot, SwitchThumb } from 'radix-vue'

const isChecked = ref(false)
</script>

<template>
  <SwitchRoot
    v-model:checked="isChecked"
    class="relative h-5 w-9 rounded-full bg-gray-200 transition-colors data-[state=checked]:bg-eos-greenery"
  >
    <SwitchThumb
      class="absolute left-0.5 top-0.5 block h-4 w-4 rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-[1rem]"
    />
  </SwitchRoot>
</template>
