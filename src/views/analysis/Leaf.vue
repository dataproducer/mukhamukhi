<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import DateRange from '@/features/date-range/DateRange.vue'
import { SwitchView } from '@/features/switch-view'

import { useStringList, type StringListItem, usePbuList, type PbuListItem } from '@/api'

import ButtonGrid from '@/features/button-grid/ButtonGrid.vue'

const route = useRoute()
const groupId = computed(() => Number(route.params.leafId))
const stringId = computed(() => Number(route.params.stringId))
const pbuId = computed(() => Number(route.params.pbuId))

const { data: stringList } = useStringList(groupId)
const { data: pbuList } = usePbuList(stringId)

const strings = computed(
  () =>
    stringList?.value?.map((item: StringListItem) => ({
      label: item.string_id.toString(),
      id: item.string_id,
    })) || Array.from({ length: 6 }, (_, i) => ({ label: `${i + 1}`, id: i + 1 })),
)
const pbus = computed(
  () =>
    pbuList?.value?.map((item: PbuListItem, index) => ({
      label: (index + 1).toString(),
      id: index + 1,
    })) || Array.from({ length: 28 }, (_, i) => ({ label: `${i + 1}`, id: i + 1 })),
)
</script>
<template>
  <NavBar>
    <DateRange />
  </NavBar>
  <FlexLayout class="contained flex-grow gap-4 pt-8" horizontal>
    <div class="flex flex-none flex-col gap-4">
      <div class="bordered min-h-[169px] flex flex-col gap-4 px-8 pb-7 pt-3">
        <h3 class="text-xl font-bold">Strings</h3>
        <ButtonGrid
          :list="strings"
          :buttonCount="6"
          :columns="3"
          parameter="stringId"
          level="string"
          :resets="['pbu']"
        />
      </div>

      <div class="bordered flex flex-col gap-4 px-8 pb-7 pt-3">
        <h3 class="text-xl font-bold">PBUs</h3>
        <ButtonGrid :list="pbus" :columns="4" level="pbu" parameter="pbuId" :disabled="!stringId" />
      </div>
    </div>

    <RouterView />
  </FlexLayout>
</template>
