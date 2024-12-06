<script setup lang="ts">
import { ref } from 'vue'
import { GridMode } from '@/features/overview/'
import { PlotMode } from '@/features/overview/'
import { RadialMode } from '@/features/overview/'

const range = ref('a')
const setRange = (value: string) => {
  range.value = value
}

const ranges = {
  a: 'Yesterday',
  b: 'Last 7 days',
  c: 'Last 30 days',
}

const mode = ref('radial')
const setMode = (value: string) => {
  mode.value = value
}
const modes = {
  grid: 'grid-view',
  plot: 'plot-view',
  radial: 'radial-view',
}
</script>

<template>
  <NavBar>
    <nav class="flex gap-5">
      <button
        v-for="(label, $range) in ranges"
        @click="setRange($range)"
        :key="$range"
        class="font-bold"
        :class="[range === $range ? 'text-clover' : 'text-midnight']"
      >
        {{ label }}
      </button>
    </nav>
    <nav class="flex gap-4">
      <button
        v-for="(icon, $mode) in modes"
        @click="setMode($mode)"
        :key="$mode"
        class="text-clover"
        :class="[mode !== $mode ? 'opacity-25' : '']"
      >
        <Icon :name="icon" class="h-6 w-6" />
      </button>
    </nav>
  </NavBar>
  <div class="contained flex flex-grow items-start">
    <GridMode v-if="mode === 'grid'" class="mx-auto my-auto" />
    <PlotMode v-if="mode === 'plot'" class="mt-7" />
    <RadialMode v-if="mode === 'radial'" class="mt-7" />
  </div>
</template>
