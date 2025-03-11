<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import MainHeader from '@/features/main-header/MainHeader.vue'
const route = useRoute()

const colorMode = computed(() => route.meta.colorMode)
</script>

<template>
  <div
    class="h-screen max-h-screen min-h-[1024px] flex flex-col overflow-hidden"
    :class="colorMode"
  >
    <main-header />
    <main class="flex flex-grow flex-col overflow-hidden">
      <!-- TODO: Transitions? -->
      <router-view />
    </main>
  </div>
</template>
