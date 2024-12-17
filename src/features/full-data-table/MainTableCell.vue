<script setup lang="ts">
import { useRoute } from 'vue-router'
const route = useRoute()

defineProps<{ label: string; id: number }>()
</script>
<template>
  <td>
    <router-link :to="`${route.path}/${id}`" class="font-bold"> {{ label }}</router-link>
  </td>
</template>
