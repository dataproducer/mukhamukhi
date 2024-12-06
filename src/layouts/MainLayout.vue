<script setup lang="ts">
import MainHeader from '@/features/main-header/MainHeader.vue'
</script>

<template>
  <div class="h-screen min-h-[1024px] flex flex-col">
    <main-header />
    <main class="flex flex-grow flex-col pb-8">
      <router-view :key="$route.fullPath" />
    </main>
  </div>
</template>
