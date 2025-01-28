<script setup lang="ts">
withDefaults(defineProps<{ value?: number }>(), { value: 0 })
</script>
<template>
  <div class="h-3 w-full overflow-hidden border border-border rounded">
    <div class="h-full bg-clover" :style="{ width: value + '%' }"></div>
  </div>
</template>
