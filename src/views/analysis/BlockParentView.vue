<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import DateRange from '@/features/date-range/DateRange.vue'
import { SwitchView } from '@/features/switch-view'

import {
  useCubeList,
  type CubeListItem,
  useStringList,
  type StringListItem,
  usePbuList,
  type PbuListItem,
} from '@/api'

import ButtonGrid from '@/features/button-grid/ButtonGrid.vue'

const route = useRoute()
const blockId = computed(() => Number(route.params.blockId))
const cubeId = computed(() => Number(route.params.cubeId))
const stringId = computed(() => Number(route.params.stringId))
const pbuId = computed(() => Number(route.params.pbuId))

const { data: cubeList } = useCubeList(blockId)
const { data: stringList } = useStringList(cubeId)
const { data: pbuList } = usePbuList(stringId)

const cubes = computed(
  () =>
    cubeList?.value?.map((item: CubeListItem) => ({ label: item.cube_name, id: item.cubeid })) ||
    Array.from({ length: 6 }, (_, i) => ({ label: `${i + 1}`, id: i + 1 })),
)
const strings = computed(
  () =>
    stringList?.value?.map((item: StringListItem) => ({
      label: item.stringid.toString(),
      id: item.stringid,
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
    <SwitchView :views="{ 'table-view': 'table', 'trend-view': 'trend' }" v-if="!pbuId" />
  </NavBar>
  <FlexLayout class="contained flex-grow gap-6 pt-10" horizontal>
    <div class="flex flex-none flex-col gap-4">
      <div class="bordered min-h-[169px] flex flex-col gap-4 px-8 pb-7 pt-3">
        <h3 class="text-xl font-bold">Cubes</h3>
        <ButtonGrid
          :list="cubes"
          :buttonCount="6"
          :columns="3"
          parameter="cubeId"
          :resets="['string', 'pbu']"
          :selected="cubeId"
        />
      </div>

      <div class="bordered min-h-[169px] flex flex-col gap-4 px-8 pb-7 pt-3">
        <h3 class="text-xl font-bold">Strings</h3>
        <ButtonGrid
          :list="strings"
          :buttonCount="6"
          :columns="3"
          parameter="stringId"
          :disabled="!cubeId"
          :resets="['pbu']"
        />
      </div>

      <div class="bordered flex flex-col gap-4 px-8 pb-7 pt-3">
        <h3 class="text-xl font-bold">PBUs</h3>
        <ButtonGrid :list="pbus" :columns="4" parameter="pbuId" :disabled="!stringId" />
      </div>
    </div>

    <RouterView />
  </FlexLayout>
</template>
