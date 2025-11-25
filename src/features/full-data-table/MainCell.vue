<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
const route = useRoute()

const path = computed(() => route.path.replace(/\/$/, ''))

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
    (props.url || `${path.value}/${props.id}`) +
    (props.preserveQuery
      ? '?' + new URLSearchParams(route.query as Record<string, string>).toString()
      : ''),
)
</script>
<template>
  <td>
    <router-link
      :to="to"
      class="font-bold text-eos-forest dark:text-eos-greenery inline-flex items-center gap-2 hover:underline"
    >
      <slot>{{ label }}</slot>
    </router-link>
  </td>
</template>
