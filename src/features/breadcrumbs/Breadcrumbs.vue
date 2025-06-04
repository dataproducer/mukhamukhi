<script setup lang="ts">
import { computed, type Ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useFetchBreadcrumbs, type BreadcrumbLevel } from '@/api/'

const route = useRoute()
const router = useRouter()

const effectiveRoute = computed(() => {
  if (route.path === '/plot' && typeof route.query.from === 'string') {
    const decoded = decodeURIComponent(route.query.from)
    const resolved = router.resolve(decoded)

    return {
      query: resolved.query,
      params: resolved.params,
    }
  }

  return {
    query: route.query,
    params: route.params,
  }
})

const customerId = computed(() => Number(effectiveRoute.value.params.customerId))
const systemId = computed(() => Number(effectiveRoute.value.params.systemId))

const groupId = computed(() =>
  effectiveRoute.value.params.groupId
    ? Number(route.params.groupId[effectiveRoute.value.params.groupId.length - 1])
    : undefined,
)
const leafId = computed(() => Number(effectiveRoute.value.params.leafId))
const stringId = computed(() => Number(effectiveRoute.value.params.stringId))
const pbuId = computed(() => Number(effectiveRoute.value.params.pbuId))

const level: Ref<BreadcrumbLevel> = computed(() => {
  if (pbuId.value) return 'pbu'
  if (stringId.value) return 'string'
  if (leafId.value) return 'group'
  if (groupId.value) return 'group'
  if (systemId.value) return 'system'
  if (customerId.value) return 'customer'
  else return ''
})

const id = computed(() => {
  if (pbuId.value) return pbuId.value
  if (stringId.value) return stringId.value
  if (leafId.value) return leafId.value
  if (groupId.value) return groupId.value
  if (systemId.value) return systemId.value
  if (customerId.value) return customerId.value
  return 0
})

const { breadcrumbs } = useFetchBreadcrumbs(level, id)

const totalBreadcrumbs = computed(() => breadcrumbs.value.map((b) => ({ ...b, class: [] })))

const queryString = computed(() =>
  route.query ? '?' + new URLSearchParams(route.query as Record<string, string>).toString() : '',
)
</script>

<template>
  <nav class="contained border-b-[.5px] border-border border-b-solid bg-background">
    <ul class="h-13 inline-flex items-center gap-4">
      <li class="w-5">
        <router-link to="/"><HomeIcon class="h-5 text-foreground" /></router-link>
      </li>
      <li
        v-for="(breadcrumb, index) in totalBreadcrumbs"
        :key="index"
        class="relative inline-flex gap-5"
      >
        <ChevronIcon class="w-3 rotate-90 text-border" />

        <div
          class="inline-flex gap-2 text-sm text-foreground font-bold"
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
