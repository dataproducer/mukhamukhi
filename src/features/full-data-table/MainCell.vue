<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
const route = useRoute()

const props = withDefaults(
  defineProps<{
    label: string | number
    id?: number | string
    url?: string
    preserveQuery?: boolean
  }>(),
  {
    preserveQuery: true,
  },
)

const to = computed(
  () =>
    (props.url || `${route.path}/${props.id}`) +
    (props.preserveQuery
      ? '?' + new URLSearchParams(route.query as Record<string, string>).toString()
      : ''),
)
</script>
<template>
  <td>
    <router-link :to="to" class="font-bold"> {{ label }}</router-link>
  </td>
</template>
