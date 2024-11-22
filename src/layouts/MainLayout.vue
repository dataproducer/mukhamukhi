<script setup lang="ts">
import MainHeader from '@/features/main-header/MainHeader.vue'
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <main-header />
    <main class="flex flex-grow flex-col">
      <router-view :key="$route.fullPath" />
    </main>
  </div>
</template>
