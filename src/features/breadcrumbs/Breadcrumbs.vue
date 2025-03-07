<script setup lang="ts">
import { computed, type Ref } from 'vue'
import { useRoute } from 'vue-router'
import { useFetchBreadcrumbs, type BreadcrumbLevel } from '@/api/'

const route = useRoute()
const customerId = computed(() => Number(route.params.customerId))
const systemId = computed(() => Number(route.params.systemId))

const groupId = computed(() =>
  route.params.groupId ? Number(route.params.groupId[route.params.groupId.length - 1]) : undefined,
)
const leafId = computed(() => Number(route.params.leafId))
const stringId = computed(() => Number(route.params.stringId))
const pbuId = computed(() => Number(route.params.pbuId))

const level: Ref<BreadcrumbLevel> = computed(() => {
  if (pbuId.value) return 'pbu'
  if (stringId.value) return 'string'
  if (leafId.value) return 'group'
  if (groupId.value) return 'group'
  if (systemId.value) return 'system'
  else return 'customer'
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

// const totalBreadcrumbs = computed(() => {
//   console.log(Object.keys(route.params).length)
//   const totalBreadcrumbsLength = Object.keys(route.params).reduce(
//     (acc, key) => acc + (Array.isArray(route.params[key]) ? route.params[key].length : 1),
//     0,
//   )
//   console.log(totalBreadcrumbsLength)
//   const ret = []
//   for (let index = 0; index < totalBreadcrumbsLength; index++) {
//     const breadcrumb = breadcrumbs.value[index]
//       ? { ...breadcrumbs.value[index], class: [] }
//       : {
//           label: '',
//           url: '',
//           class: ['skeleton h-5 w-20'],
//         }
//     breadcrumb.class.push(index === totalBreadcrumbsLength - 1 ? 'font-bold' : 'cursor-pointer')

//     ret.push(breadcrumb)
//   }
//   return ret
// })

const totalBreadcrumbs = computed(() => breadcrumbs.value.map((b) => ({ ...b, class: [] })))

const queryString = computed(() =>
  route.query ? '?' + new URLSearchParams(route.query as Record<string, string>).toString() : '',
)
</script>

<template>
  <nav class="contained border-b-[.5px] border-border border-b-solid">
    <ul class="h-13 inline-flex items-center gap-4">
      <li class="w-5">
        <router-link to="/"><HomeIcon class="h-5" /></router-link>
      </li>
      <li
        v-for="(breadcrumb, index) in totalBreadcrumbs"
        :key="index"
        class="relative inline-flex gap-5"
      >
        <ChevronIcon class="w-3 rotate-90 text-border" />

        <div
          class="inline-flex gap-2 text-sm text-midnight font-bold"
          :class="breadcrumb.class"
          v-if="index === totalBreadcrumbs.length - 1"
        >
          {{ breadcrumb.label }}
        </div>

        <router-link
          :to="breadcrumb.url + queryString"
          class="text-sm text-midnight"
          :class="breadcrumb.class"
          v-else
          >{{ breadcrumb.label }}</router-link
        >
      </li>
    </ul>
  </nav>
</template>
