<script setup lang="ts">
import {
  SystemsCard,
  NameplateCard,
  ChargeDischargeCard,
  DischargeDurationCard,
} from '@/features/cards'
</script>
<template>
  <div class="h-full w-full flex gap-12">
    <div class="h-full min-w-[330px] w-[330px] flex flex-col gap-12 overflow-auto">
      <SystemsCard class="flex-none" />
      <NameplateCard class="flex-none" />
      <ChargeDischargeCard class="flex-none" />
      <DischargeDurationCard class="flex-none" />
    </div>

    <div class="w-full flex justify-center bg-light-600 p-10">
      <div class="aspect-square h-full max-h-full max-w-full shadow-2xl"><RingChartTest /></div>
    </div>
  </div>
</template>
