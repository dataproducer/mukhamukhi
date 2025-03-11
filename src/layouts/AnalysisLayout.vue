<script setup lang="ts">
import { Breadcrumbs } from '@/features/breadcrumbs'
</script>
<template>
  <Breadcrumbs />
  <div class="max-h-full flex flex-grow flex-col overflow-hidden pb-8">
    <router-view />
  </div>
</template>
<style scoped></style>
