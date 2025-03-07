<script setup lang="ts">
import { formatValue } from '@/utils/number'
defineProps<{ value: string | number | null }>()
</script>
<template>
  <td>
    <span class="font-medium" v-if="value !== null"
      >{{ formatValue(Number(value || 0), 2) }} %</span
    >
  </td>
</template>
