<script setup lang="ts">
import { computed, type Component } from 'vue'

import { provideLoadingState } from '@/composables/useLoadingState'
import { ClockIcon, BoltIcon, ArrowPathIcon } from '@heroicons/vue/24/outline'
import ThermometerIcon from '@/components/ui/Icon/icons/ThermometerIcon.vue'
import DischargeIcon from '@/components/ui/Icon/icons/DischargeIcon.vue'
import ReloadWithCheck from '@/components/ui/Icon/icons/ReloadWithCheck.vue'

export type CardWithIconType = 'power' | 'time' | 'discharge' | 'temp' | 'cycle'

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
      return ReloadWithCheck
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

const iconColor = computed(() => '#009A44')
const showIcon = computed(() => Boolean(iconComponent.value || (isLoading.value && props.icon)))
</script>
<template>
  <div
    class="blur-overlay flex flex-col justify-between relative border border-border border-solid bg-white text-foreground"
    :class="padding"
  >
    <div class="flex items-center justify-between relative">
      <p class="uppercase font-medium text-midnight max-w-10/12" :class="titleTextClass">
        <slot name="title" />
      </p>
      <div
        v-if="showIcon || $slots.icon"
        class="flex shrink-0 items-center justify-center text-midnight absolute -top-1 right-0"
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
          <span class="text-sm text-midnight font-inter" :class="unitTextClass">
            <slot name="unit" />
          </span>
        </div>
      </transition>
    </div>
  </div>
</template>
