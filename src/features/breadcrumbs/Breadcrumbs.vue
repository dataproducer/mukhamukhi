<script setup lang="ts">
import { computed, ref, type Ref } from 'vue'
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

const level: Ref<BreadcrumbLevel> = computed(() => {
  if (pbuId.value) return 'pbu'
  if (stringId.value) return 'string'
  if (cubeId.value) return 'cube'
  if (blockId.value) return 'block'
  if (inverterId.value) return 'inverter'
  if (systemId.value) return 'system'
  else return 'customer'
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

const { breadcrumbs, siblings } = useFetchBreadcrumbs(level, id)
const totalBreadcrumbs = computed(() => {
  const totalBreadcrumbsLength = Object.keys(route.params).length + 1
  const ret = []
  for (let index = 0; index < totalBreadcrumbsLength; index++) {
    const breadcrumb = breadcrumbs.value[index]
      ? { ...breadcrumbs.value[index], class: [] }
      : {
          label: '',
          url: '',
          class: ['skeleton h-5 w-20'],
        }
    if (index === totalBreadcrumbsLength - 1) breadcrumb.class.push('font-bold')
    if (index !== totalBreadcrumbsLength - 1) breadcrumb.class.push('cursor-pointer')
    ret.push(breadcrumb)
  }
  return ret
})

const showSiblings = ref(false)
const replaceBreadcrumbLabel = (label: string) => {
  breadcrumbs.value[4].label = label
}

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
          v-if="siblings.length > 1 && index === 4"
          class="inline-flex cursor-pointer gap-2 text-sm text-midnight"
          :class="breadcrumb.class"
          @click="showSiblings = !showSiblings"
          v-on-click-outside="() => (showSiblings = false)"
        >
          <span>{{ breadcrumb.label }}</span>
          <ChevronIcon
            class="w-3 transition-all"
            :class="[showSiblings ? '' : 'rotate-180']"
            v-if="breadcrumb.label"
          />
        </div>

        <div
          class="inline-flex gap-2 text-sm text-midnight font-bold"
          :class="breadcrumb.class"
          v-else-if="index === breadcrumbs.length - 1"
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

        <Transition name="fade">
          <div
            v-if="siblings.length > 1 && index === 4 && showSiblings"
            class="absolute left-[20px] top-[24px] z-10 min-w-[200px] border border-border bg-white shadow"
          >
            <router-link
              :to="sibling.url + queryString"
              class="block px-4 text-nowrap text-sm text-midnight"
              :class="[
                index === 0 ? 'pt-3' : 'pt-2',
                index === siblings.length - 1 ? 'pb-3' : 'pb-2',
                sibling.url === breadcrumb.url ? 'bg-accent' : '',
              ]"
              v-for="(sibling, index) in siblings"
              :key="index"
              @click="replaceBreadcrumbLabel(sibling.label)"
              >{{ sibling.label }}
            </router-link>
          </div>
        </Transition>
      </li>
    </ul>
  </nav>
</template>
