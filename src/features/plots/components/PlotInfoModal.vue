<script setup lang="ts">
import { ref } from 'vue'
import { DialogRoot, DialogOverlay, DialogContent } from 'radix-vue'

// Gestures data
interface Gesture {
  label: string
  desc: string
  video: string
}

const gestures: Gesture[] = [
  {
    label: 'Click',
    desc: 'toggles a single PBU line',
    video: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
  },
  {
    label: 'Click & drag',
    desc: 'across names to bulk‑toggle',
    video: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
  },
  {
    label: 'Double‑click',
    desc: 'isolates that PBU',
    video: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
  },
  {
    label: 'Triple‑click',
    desc: 'shows every line again',
    video: 'https://storage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
  },
  // {
  //   label: 'Shift + drag',
  //   desc: 'selects a custom time‑range',
  //   video:
  //     'https://storage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4',
  // },
]

const open = ref(false)
const activeIdx = ref(0) // which gesture is shown
defineExpose({ open })
</script>

<template>
  <Button
    variant="secondary"
    class="h-5 w-5 flex items-center justify-center rounded-full px-2 py-2 text-sm text-foreground bg-background dark:text-gray-800 dark:bg-gray-400 hover:bg-clover hover:text-white dark:hover:text-white"
    @click="open = true"
    title="Plot interactions"
    aria-label="Plot interactions"
  >
    ?
  </Button>
  <!-- Modal -->
  <DialogRoot :open="open" @update:open="open = $event">
    <DialogOverlay class="backdrop-blur-sm fixed inset-0 z-50 bg-black/40" />

    <DialogContent
      class="fixed left-1/2 top-1/2 z-50 max-w-5xl w-[95vw] flex flex-col overflow-hidden rounded-xl bg-white shadow-lg md:flex-row -translate-x-1/2 -translate-y-1/2"
    >
      <!-- LEFT ─ active gesture video -->
      <div class="relative aspect-video flex-1 bg-black">
        <video
          :key="activeIdx"
          autoplay
          loop
          muted
          playsinline
          class="object-cover absolute inset-0 h-full w-full"
          :src="gestures[activeIdx].video"
        />
      </div>

      <!-- RIGHT ─ legend of gestures -->
      <div class="w-full flex flex-1 flex-col gap-4 p-6 text-sm md:w-[25%] md:flex-none">
        <h2 class="text-lg font-semibold">Plot interactions</h2>

        <ul class="space-y-4">
          <li
            v-for="(g, i) in gestures"
            :key="g.label"
            class="cursor-pointer"
            @click="activeIdx = i"
          >
            <div :class="[' semi-bold', i === activeIdx ? 'font-semibold' : 'font-medium']">
              {{ g.label }}
            </div>
            <div class="text-sm text-gray-500">
              {{ g.desc }}
            </div>
          </li>
        </ul>
      </div>
    </DialogContent>
  </DialogRoot>
</template>
