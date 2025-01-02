<script setup lang="ts">
import { formatValue } from '@/utils/number'
defineProps<{ value: number | null }>()
</script>
<template>
  <td>
    <span class="font-bold">{{ formatValue(value || 0, 2) }}%</span>
  </td>
</template>
