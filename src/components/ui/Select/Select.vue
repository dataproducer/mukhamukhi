<script setup lang="ts">
import { computed } from 'vue'
// import { Icon } from '@iconify/vue'
import {
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectPortal,
  SelectRoot,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectTrigger,
  SelectValue,
  SelectViewport,
} from 'radix-vue'

const props = defineProps<{
  options: { label: string; value: string | null; disabled?: boolean }[] | string[]
  placeholder?: string
  label?: string
}>()
const normalizedOptions = computed(() =>
  props.options.map((option) => {
    if (typeof option === 'string') {
      return { label: option, value: option, disabled: false }
    }
    return { ...option, disabled: option.disabled ?? false }
  }),
)
</script>

<template>
  <SelectRoot>
    <SelectTrigger
      class="h-[35px] min-w-[160px] inline-flex items-center justify-between gap-[5px] border border-border rounded bg-background px-[15px] text-foreground leading-none outline-none transition-colors data-placeholder:text-foreground dark:border-gray-500 dark:bg-gray-900"
      aria-label="Customise options"
    >
      <SelectValue :placeholder="placeholder" />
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
          <SelectLabel
            v-if="label"
            class="mb-1 border-b border-border px-[25px] pb-1 text-foreground font-bold leading-[25px]"
          >
            {{ label }}
          </SelectLabel>
          <SelectGroup>
            <SelectItem
              v-for="(option, index) in normalizedOptions"
              :key="index"
              class="relative h-[25px] flex select-none items-center rounded-[3px] bg-background pl-[25px] pr-[35px] text-foreground leading-none data-[disabled]:pointer-events-none data-[highlighted]:bg-eos-greenery data-[state=checked]:(bg-clover text-white) hover:bg-gray-100 data-[highlighted]:text-black data-[disabled]:opacity-50 data-[highlighted]:outline-none dark:data-[highlighted]:bg-eos-greenery dark:hover:bg-gray-700 data-[highlighted]:data-[state=checked]:(bg-clover text-white) dark:data-[highlighted]:text-black"
              :value="option.value as string"
              :disabled="option.disabled"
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
