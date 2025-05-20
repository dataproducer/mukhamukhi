<script setup lang="ts">
import MainHeader from '@/features/main-header/MainHeader.vue'
// const commitHash = __COMMIT_HASH__
// const commitDate = new Date(__COMMIT_DATE__)
//   .toISOString()
//   .slice(2, 16)
//   .replace(/[-T:]/g, '') // → '20240321_1715'
//   .replace(/^(\d{8})(\d{4})$/, '$1$2')
// // const appVersion = __APP_VERSION__
</script>

<template>
  <div class="relative h-screen max-h-screen min-h-[1024px] flex flex-col overflow-hidden">
    <main-header />
    <main class="flex flex-grow flex-col overflow-hidden">
      <!-- TODO: Transitions? -->
      <router-view />
    </main>
    <!-- <div class="absolute bottom-2 left-2 text-xs">build {{ commitDate }}</div> -->
    <div class="absolute bottom-2 right-2 hidden text-xs">Something hidden</div>
  </div>
</template>
