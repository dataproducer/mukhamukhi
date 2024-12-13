<script setup lang="ts">
import { computed } from 'vue'
import { useLoadingState } from '@/composables/useLoadingState'

const isLoading = useLoadingState()

const props = withDefaults(
  defineProps<{
    dir?: 'up' | 'down' | 'in' | 'out' | 'none'
    mode?: 'blue' | 'red' | 'green' | 'yellow'
    size?: 'base' | 'sm'
    config?: {
      label: string
      bulletClass?: string
      icon?: string
      iconClass?: string
    }
  }>(),
  {
    dir: 'none',
    mode: 'blue',
    size: 'base',
  },
)

const textSize = computed(() => (props.size === 'base' ? 'text-sm' : 'text-xs'))
//const { label, bulletClass, icon, iconClass } = props.config || {}
</script>
<template>
  <div class="flex items-center gap-2">
    <slot name="bullet">
      <ValueCardBullet :dir="dir" :mode="mode" :class="[config?.bulletClass]">
        <Icon
          :name="config?.icon"
          :class="[config?.iconClass]"
          v-if="config?.icon"
          class="h-3 transform text-midnight transition-all transition-duration-300"
        />
        <!-- <component :is="config?.icon" :class="[config?.iconClass]" v-if="config?.icon" /> -->
      </ValueCardBullet>
    </slot>
    <span class="skeleton w-30 text-sm" v-if="isLoading">&nbsp;</span>
    <span :class="[textSize]" v-else
      ><slot>{{ config?.label }}</slot></span
    >
  </div>
</template>
