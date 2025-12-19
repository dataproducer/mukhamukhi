<script setup lang="ts">
import { computed, ref, type Component, watch, useSlots } from 'vue'

import { provideLoadingState } from '@/composables/useLoadingState'
import { ClockIcon, BoltIcon, ArrowPathIcon } from '@heroicons/vue/24/outline'
import ThermometerIcon from '@/components/ui/Icon/icons/ThermometerIcon.vue'
import DischargeIcon from '@/components/ui/Icon/icons/DischargeIcon.vue'
import ReloadWithCheck from '@/components/ui/Icon/icons/ReloadWithCheck.vue'
import Heartbeat from '@/components/ui/Icon/icons/Heartbeat.vue'
import BatteryMedium from '@/components/ui/Icon/icons/BatteryMedium.vue'

export type CardWithIconType =
  | 'power'
  | 'time'
  | 'discharge'
  | 'temp'
  | 'cycle'
  | 'heartbeat'
  | 'charge'
  | 'bolt'

type ToggleOption = {
  label: string
  value: string
}

const props = withDefaults(
  defineProps<{
    isLoading?: boolean
    size?: 'sm' | 'base'
    icon?: CardWithIconType
    toggleOptions?: ToggleOption[]
    modelValue?: string
  }>(),
  {
    isLoading: false,
    size: 'base',
    icon: undefined,
    toggleOptions: undefined,
    modelValue: undefined,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const isLoading = computed(() => props.isLoading)
const internalToggle = ref<string | undefined>(props.toggleOptions?.[0]?.value)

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
    case 'heartbeat':
      return Heartbeat
    case 'charge':
      return BatteryMedium
    case 'bolt':
      return BoltIcon
    default:
      return null
  }
})

const slots = useSlots()

const iconColor = computed(() => '#009A44')
const showIcon = computed(() => Boolean(iconComponent.value || (isLoading.value && props.icon)))
const hasToggle = computed(() => (props.toggleOptions?.length || 0) > 0)
const hasToggleSlot = computed(() => Boolean(slots.toggle))
const hasToggleContent = computed(() => hasToggle.value || hasToggleSlot.value)
const shouldShowTitle = computed(() => !hasToggleContent.value)
const activeToggle = computed({
  get: () => {
    if (!hasToggleContent.value) return undefined
    if (props.modelValue !== undefined) return props.modelValue
    return internalToggle.value ?? props.toggleOptions?.[0]?.value
  },
  set: (value: string | undefined) => {
    if (value !== undefined) {
      if (props.modelValue !== undefined) {
        emit('update:modelValue', value)
      } else {
        internalToggle.value = value
      }
    }
  },
})

const selectToggle = (value: string) => {
  if (!hasToggleContent.value) return
  activeToggle.value = value
}

watch(
  () => props.toggleOptions,
  (options) => {
    if (options?.length) {
      internalToggle.value = options[0]?.value
    }
  },
  { immediate: true },
)
</script>
<template>
  <div
    class="blur-overlay flex flex-col justify-between relative border border-border border-solid bg-white"
    :class="padding"
  >
    <div class="flex items-center justify-between gap-3">
      <div class="flex items-center gap-3 min-h-7">
        <p
          v-if="shouldShowTitle"
          class="uppercase font-medium whitespace-nowrap"
          :class="titleTextClass"
        >
          <slot name="title" />
        </p>
        <div v-else class="flex items-center">
          <slot
            name="toggle"
            :active="activeToggle"
            :select="selectToggle"
            :options="toggleOptions"
          >
            <div
              class="inline-flex overflow-hidden rounded-lg border border-border divide-x divide-border"
            >
              <button
                v-for="option in toggleOptions"
                :key="option.value"
                type="button"
                class="px-4 py-1.5 text-xs font-semibold uppercase tracking-wide transition-colors text-midnight"
                :class="
                  activeToggle === option.value ? 'bg-green-100' : 'bg-gray-100 hover:bg-gray-50'
                "
                :aria-pressed="activeToggle === option.value"
                @click="selectToggle(option.value)"
              >
                {{ option.label }}
              </button>
            </div>
          </slot>
        </div>
      </div>
      <div
        v-if="showIcon || $slots.icon"
        class="flex shrink-0 items-center justify-center self-start"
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
          <div class="font-inter font-bold text-black dark:text-white" :class="valueTextClass">
            <slot name="value">
              <slot />
            </slot>
          </div>
          <span class="text-sm text-midnight dark:text-gray-300 font-inter" :class="unitTextClass">
            <slot name="unit" />
          </span>
        </div>
      </transition>
    </div>
  </div>
</template>
