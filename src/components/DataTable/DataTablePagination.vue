<script lang="ts" setup>
import { computed } from 'vue'

const { total = 0, perPage = 10 } = defineProps<{
  total: number
  perPage: number
}>()

const page = defineModel('page', {
  type: Number,
  default: 1,
})

const FLOATING_LINK_COUNT = 5 // Floating links are the ones that are not the first and last links
const SIDE_LINK_COUNT = Math.floor(FLOATING_LINK_COUNT / 2)
const totalPages = computed(() => Math.ceil(total / perPage))

const leftItem = computed(() =>
  Math.max(Math.min(page.value - SIDE_LINK_COUNT, totalPages.value - FLOATING_LINK_COUNT), 2),
)
const rightItem = computed(() =>
  Math.min(Math.max(page.value + SIDE_LINK_COUNT, 6), totalPages.value - 1),
)

const links = computed(() => {
  const ret = []
  // link to page 1 is always present
  ret.push(1)
  // 2 is the first posible floating link after the first page
  // if greater than 2, then we show a gap
  if (leftItem.value > 2) {
    ret.push('...')
  }
  for (let i = leftItem.value; i <= rightItem.value; i += 1) {
    ret.push(i)
  }
  // totalPages -1 is the last possible floating link
  // if lower totalPages -1, then we show a gap
  if (rightItem.value < totalPages.value - 1) {
    ret.push('...')
  }
  // link to last page is always present if more than one page
  if (totalPages.value > 1) ret.push(totalPages.value)
  return ret
})

const setPage = (p: number) => {
  page.value = p
}
</script>

<template>
  <template v-if="total > 0">
    <div
      class="inline-flex justify-center border-[.5px] border-border rounded divide-x-[.5px] divide-border"
    >
      <button
        @click="setPage(page - 1)"
        class="w-11 flex items-center justify-center gap-2"
        :disabled="!!(page <= 1)"
      >
        <ChevronIcon class="w-3 text-gray-500 -rotate-90" />
      </button>

      <template v-for="(item, i) in links">
        <div v-if="typeof item !== 'number'" :key="i" class="w-10 pt-2 text-center">
          {{ item }}
        </div>
        <button
          v-else
          :key="item"
          @click="() => setPage(item)"
          class="h-8 min-w-8 px-2"
          :class="item === page ? 'bg-gray-100 text-gray-700' : 'text-gray-500'"
          :disabled="page === item"
        >
          {{ item }}
        </button>
      </template>

      <button
        @click="setPage(page + 1)"
        class="w-11 flex items-center justify-center gap-2"
        :disabled="page >= totalPages"
      >
        <ChevronIcon class="w-3 rotate-90 text-gray-500" />
      </button>
    </div>
  </template>
  <template v-else>
    <div class="px-4 py-2 text-center">No Results</div>
  </template>
</template>
