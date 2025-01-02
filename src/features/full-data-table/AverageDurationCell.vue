<script setup lang="ts">
defineProps<{ value: number | null }>()
</script>
<template>
  <td>
    <span class="font-bold">{{ value }} {{ value !== null ? 'hours' : '' }}</span>
  </td>
</template>
