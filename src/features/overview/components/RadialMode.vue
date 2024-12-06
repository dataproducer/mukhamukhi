<script setup lang="ts">
import { SystemsCard, NameplateCard, ChargeCard, DischargeDurationCard } from '@/features/cards'
</script>
<template>
  <div class="w-full flex gap-7">
    <div class="w-[330px] flex flex-col gap-7">
      <SystemsCard />
      <NameplateCard />
      <ChargeCard />
      <DischargeDurationCard />
    </div>

    <div class="w-full flex justify-center bg-light-600 p-10">
      <div class="aspect-square h-full max-h-full max-w-full shadow-2xl"><RingChartTest /></div>
    </div>
  </div>
</template>
