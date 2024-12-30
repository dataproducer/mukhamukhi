<script setup lang="ts">
import { computed, type Ref } from 'vue'
import { useRoute } from 'vue-router'
import { useFetchBreadcrumbs, type BreadcrumbLevel } from '@/api/useFetchBreadcrumbs'

const route = useRoute()
const customerId = computed(() => Number(route.params.customerId))
const systemId = computed(() => Number(route.params.systemId))
const inverterId = computed(() => Number(route.params.inverterId))
const blockId = computed(() => Number(route.params.blockId))
const cubeId = computed(() => Number(route.params.cubeId))
const stringId = computed(() => Number(route.params.stringId))
const pbuId = computed(() => Number(route.params.pbuId))

const level: Ref<BreadcrumbLevel | undefined> = computed(() => {
  if (pbuId.value) return 'pbu'
  if (stringId.value) return 'string'
  if (cubeId.value) return 'cube'
  if (blockId.value) return 'block'
  if (inverterId.value) return 'inverter'
  if (systemId.value) return 'system'
  if (customerId.value) return 'customer'
  return undefined
})

const id = computed(() => {
  if (pbuId.value) return pbuId.value
  if (stringId.value) return stringId.value
  if (cubeId.value) return cubeId.value
  if (blockId.value) return blockId.value
  if (inverterId.value) return inverterId.value
  if (systemId.value) return systemId.value
  if (customerId.value) return customerId.value
  return 0
})

const { breadcrumbs } = useFetchBreadcrumbs(level, id)
</script>

<template>
  <nav class="contained border-b-[.5px] border-border border-b-solid">
    <ul class="h-13 inline-flex items-center gap-5">
      <li class="w-5">
        <router-link to="/"><HomeIcon class="h-5" /></router-link>
      </li>
      <li v-for="(breadcrumb, index) in breadcrumbs" :key="index">
        <!-- TODO: update and add query params? add prop to make it optional -->
        <router-link :to="breadcrumb.url" class="text-sm text-midnight">{{
          breadcrumb.label
        }}</router-link>
      </li>
    </ul>
  </nav>
</template>
