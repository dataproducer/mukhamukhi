<script setup lang="ts">
import { RouterLink } from 'vue-router'
import useOverview from '@/features/overview/useOverview'

const overview = useOverview()

const routes = {
  'grid-view': '/overview/grid',
  'plot-view': '/overview/plot',
  'radial-view': '/overview/radial',
}
</script>

<template>
  <NavBar class="flex-none">
    <nav class="flex gap-5">
      <button
        v-for="(label, $interval) in overview.intervals"
        @click="overview.setInterval($interval)"
        :key="$interval"
        class="font-bold transition-colors duration-200"
        :class="[
          overview.interval === $interval ? 'text-clover' : 'text-midnight hover:(text-pear)',
        ]"
      >
        {{ $interval }}
      </button>
    </nav>
    <nav class="flex gap-4">
      <RouterLink
        v-for="(route, icon) in routes"
        :key="icon"
        :to="route"
        class="text-clover"
        :class="{ 'opacity-25': $route.path !== route }"
        ><Icon :name="icon" class="h-6 w-6"
      /></RouterLink>
    </nav>
  </NavBar>
  <div class="contained max-h-full flex flex-grow items-start overflow-hidden pt-7">
    <router-view :key="$route.fullPath" />
  </div>
</template>
