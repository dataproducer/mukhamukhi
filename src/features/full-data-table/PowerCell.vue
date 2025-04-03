<script setup lang="ts">
defineProps<{ value: string | number | null }>()
</script>
<template>
  <td>
    <span class="font-medium" v-if="value !== null">{{ Math.round(Number(value)) }} kW</span>
  </td>
</template>
