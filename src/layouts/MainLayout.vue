<script setup lang="ts">
import MainHeader from '@/features/main-header/MainHeader.vue'
</script>

<template>
  <div class="h-screen max-h-screen min-h-[1024px] flex flex-col overflow-hidden">
    <main-header />
    <main class="flex flex-grow flex-col overflow-hidden pb-8">
      <!-- TODO: Transitions? -->
      <router-view />
    </main>
  </div>
</template>
