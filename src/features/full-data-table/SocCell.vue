<script setup lang="ts">
import { formatValue } from '@/utils/number'
defineProps<{ value: string | number | null }>()
</script>
<template>
  <td>
    <span class="font-bold">{{ formatValue(Number(value || 0), 2) }}%</span>
  </td>
</template>
