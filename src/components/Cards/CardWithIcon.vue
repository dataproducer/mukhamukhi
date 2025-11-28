<script setup lang="ts">
import { computed, type Component } from 'vue'

import { provideLoadingState } from '@/composables/useLoadingState'
import { ClockIcon, BoltIcon, ArrowPathIcon } from '@heroicons/vue/24/outline'
import ThermometerIcon from '@/components/ui/Icon/icons/ThermometerIcon.vue'
import DischargeIcon from '@/components/ui/Icon/icons/DischargeIcon.vue'

export type CardWithIconType = 'power' | 'time' | 'discharge' | 'temp' | 'cycle'

const ICON_COLORS: Record<CardWithIconType, string> = {
  time: '#009A44',
  power: '#545454',
  discharge: '#1447E6',
  cycle: '#009A44',
  temp: '#009A44',
}

const props = withDefaults(
  defineProps<{
    isLoading?: boolean
    size?: 'sm' | 'base'
    icon?: CardWithIconType
  }>(),
  {
    isLoading: false,
    size: 'base',
    icon: undefined,
  },
)

const isLoading = computed(() => props.isLoading)

provideLoadingState(isLoading)

const padding = computed(() => (props.size === 'sm' ? 'px-4 py-3' : 'px-6 py-6'))
const valueSpacing = computed(() => (props.size === 'sm' ? 'pt-2' : 'pt-4'))
const iconSize = computed(() => 'h-5 w-5')
const titleTextClass = computed(() => 'text-xs leading-4.5')
const valueTextClass = computed(() => 'text-4xl leading-14')
const unitTextClass = computed(() => 'text-sm leading-6')
const valueSkeletonClass = computed(() => (props.size === 'sm' ? 'h-8 w-20' : 'h-10 w-24'))
const unitSkeletonClass = computed(() => (props.size === 'sm' ? 'h-4 w-5' : 'h-5 w-6'))

const iconComponent = computed<Component | null>(() => {
  switch (props.icon) {
    case 'power':
      return BoltIcon
    case 'time':
      return ClockIcon
    case 'cycle':
      return ArrowPathIcon
    case 'temp':
      return ThermometerIcon
    case 'discharge':
      return DischargeIcon
    default:
      return null
  }
})

const iconColor = computed(() => (props.icon ? ICON_COLORS[props.icon] : '#545454'))
const showIcon = computed(() => Boolean(iconComponent.value || (isLoading.value && props.icon)))
</script>
<template>
  <div
    class="blur-overlay relative border border-border border-solid bg-white text-foreground"
    :class="padding"
  >
    <div class="flex items-center justify-between">
      <p class="uppercase font-medium text-midnight" :class="titleTextClass">
        <slot name="title" />
      </p>
      <div
        v-if="showIcon || $slots.icon"
        class="flex shrink-0 items-center justify-center text-midnight"
        :class="iconSize"
      >
        <slot name="icon">
          <span v-if="isLoading" class="skeleton block h-full w-full rounded-sm">&nbsp;</span>
          <component
            v-else-if="iconComponent"
            :is="iconComponent"
            aria-hidden="true"
            class="h-full w-full"
            :style="{ color: iconColor }"
          />
        </slot>
      </div>
    </div>

    <div :class="valueSpacing">
      <transition name="fade" mode="out-in">
        <div v-if="isLoading" class="flex items-baseline gap-2">
          <span :class="['skeleton rounded-sm', valueSkeletonClass]">&nbsp;</span>
          <span :class="['skeleton rounded-sm', unitSkeletonClass]">&nbsp;</span>
        </div>
        <div v-else class="flex items-baseline gap-2">
          <div class="font-inter font-bold text-black" :class="valueTextClass">
            <slot name="value">
              <slot />
            </slot>
          </div>
          <span class="font-semibold text-midnight" :class="unitTextClass">
            <slot name="unit" />
          </span>
        </div>
      </transition>
    </div>
  </div>
</template>
