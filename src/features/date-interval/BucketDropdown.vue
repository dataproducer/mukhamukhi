<script setup lang="ts">
import { computed } from 'vue'
import {
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectPortal,
  SelectRoot,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectTrigger,
  SelectValue,
  SelectViewport,
} from 'radix-vue'
import { useDateInterval } from './useDateInterval'
import type { TimeBucket } from '@/api/types'

const interval = useDateInterval()

const bucketOptions: { label: string; value: TimeBucket }[] = [
  { label: 'Minute', value: 'minute' },
  { label: 'Hourly', value: 'hourly' },
  { label: 'Daily', value: 'daily' },
]

const currentBucket = computed(() => interval.bucket.value)

const options = computed(() =>
  bucketOptions.map((option) => ({
    ...option,
    disabled: !interval.availableBuckets.value.includes(option.value),
  })),
)

function handleValueChange(value: string) {
  if (value && (value === 'minute' || value === 'hourly' || value === 'daily')) {
    interval.setBucket(value)
  }
}
</script>

<template>
  <SelectRoot :model-value="currentBucket" @update:model-value="handleValueChange">
    <SelectTrigger
      class="h-[35px] min-w-[100px] inline-flex items-center justify-between gap-[5px] border border-border rounded bg-background px-[15px] text-foreground leading-none outline-none transition-colors data-[placeholder]:text-foreground"
      aria-label="Select time bucket"
    >
      <SelectValue :placeholder="'Select bucket'" />
      <ChevronIcon class="h-3.5 w-3.5 rotate-180" />
    </SelectTrigger>

    <SelectPortal>
      <SelectContent
        class="will-change-[opacity,transform] data-[side=top]:animate-slideDownAndFade data-[side=right]:animate-slideLeftAndFade data-[side=bottom]:animate-slideUpAndFade data-[side=left]:animate-slideRightAndFade z-[100] min-w-[160px] rounded bg-background text-foreground shadow-[0px_10px_38px_-10px_rgba(22,_23,_24,_0.35),_0px_10px_20px_-15px_rgba(22,_23,_24,_0.2)]"
        :side-offset="5"
      >
        <SelectScrollUpButton
          class="h-[25px] flex cursor-default items-center justify-center bg-background text-foreground"
        >
          <ChevronIcon class="rotate h-3.5 w-3.5" />
        </SelectScrollUpButton>

        <SelectViewport class="p-0">
          <SelectGroup>
            <SelectItem
              v-for="option in options"
              :key="option.value"
              :value="option.value"
              :disabled="option.disabled"
              class="relative h-[25px] flex select-none items-center rounded-[3px] bg-background pl-[25px] pr-[35px] text-foreground leading-none data-[disabled]:pointer-events-none data-[highlighted]:bg-eos-greenery data-[state=checked]:(bg-clover text-white) hover:bg-gray-100 data-[highlighted]:text-black data-[disabled]:opacity-50 data-[highlighted]:outline-none dark:data-[highlighted]:bg-eos-greenery dark:hover:bg-gray-700 data-[highlighted]:data-[state=checked]:(bg-clover text-white) dark:data-[highlighted]:text-black"
            >
              <SelectItemIndicator
                class="absolute left-0 w-[25px] inline-flex items-center justify-center"
              >
                <CheckIcon class="h-3.5 w-3.5" />
              </SelectItemIndicator>
              <SelectItemText class="dark:text-white">
                {{ option.label }}
              </SelectItemText>
            </SelectItem>
          </SelectGroup>
        </SelectViewport>
        <SelectScrollDownButton
          class="h-[25px] flex cursor-default items-center justify-center bg-background text-foreground"
        >
          <ChevronIcon class="h-3.5 w-3.5 rotate-180" />
        </SelectScrollDownButton>
      </SelectContent>
    </SelectPortal>
  </SelectRoot>
</template>
