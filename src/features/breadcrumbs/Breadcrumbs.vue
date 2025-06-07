<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useBreadcrumbsStore } from '@/stores/useBreadcrumbsStore'

const route = useRoute()
const breadcrumbsStore = useBreadcrumbsStore()

// Update and fetch breadcrumbs when route changes

const totalBreadcrumbs = computed(() =>
  breadcrumbsStore.breadcrumbs.map((b) => ({ ...b, class: [] })),
)

const queryString = computed(() =>
  route.query ? '?' + new URLSearchParams(route.query as Record<string, string>).toString() : '',
)
</script>

<template>
  <nav class="contained border-b-[.5px] border-border border-b-solid bg-background">
    <ul class="h-13 inline-flex items-center gap-2">
      <li class="w-5">
        <router-link to="/"><HomeIcon class="h-5 text-foreground" /></router-link>
      </li>
      <li v-for="(breadcrumb, index) in totalBreadcrumbs" :key="index" class="relative inline-flex">
        <ChevronIcon class="w-3 rotate-90 text-border" />

        <div
          class="inline-flex px-2 text-sm text-foreground font-bold"
          :class="breadcrumb.class"
          v-if="index === totalBreadcrumbs.length - 1"
        >
          {{ breadcrumb.label }}
        </div>

        <router-link
          :to="breadcrumb.url + queryString"
          class="rounded bg-background px-2 py-1 text-sm text-foreground transition-colors hover:bg-gray-100 dark:hover:bg-gray-800"
          :class="breadcrumb.class"
          v-else
          >{{ breadcrumb.label }}</router-link
        >
      </li>
    </ul>
  </nav>
</template>
