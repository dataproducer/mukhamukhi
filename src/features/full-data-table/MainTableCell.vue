<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
const route = useRoute()

const props = defineProps<{ label: string; id: number; url?: string }>()

const to = computed(() => props.url || `${route.path}/${props.id}`)
</script>
<template>
  <td>
    <router-link :to="to" class="font-bold"> {{ label }}</router-link>
  </td>
</template>
