<script setup lang="ts">
defineProps<{ value: string | number | null }>()
</script>
<template>
  <span>{{ value }} {{ value !== null ? 'hours' : '' }}</span>
</template>
