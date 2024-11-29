<script setup lang="ts">
import MainHeader from '@/features/main-header/MainHeader.vue'
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <main-header />
    <main class="flex flex-grow flex-col pb-6">
      <router-view :key="$route.fullPath" />
    </main>
  </div>
</template>
