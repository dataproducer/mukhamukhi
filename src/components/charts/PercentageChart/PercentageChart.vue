<script setup lang="ts">
withDefaults(defineProps<{ value?: number }>(), { value: 0 })
</script>
<template>
  <div class="h-3 w-full rounded bg-gray-200">
    <div class="h-3 rounded bg-clover" :style="{ width: value + '%' }"></div>
  </div>
</template>
