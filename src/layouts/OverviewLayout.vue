<script setup lang="ts">
import { RouterLink } from 'vue-router'
// import useOverview from '@/features/overview/useOverview'
import DateRange from '@/features/date-range/DateRange.vue'

// const overview = useOverview()

const routes = {
  // 'grid-view': '/overview/grid',
  // 'plot-view': '/overview/plot',
  // 'radial-view': '/overview/radial',
}
</script>

<template>
  <NavBar class="flex-none">
    <nav class="flex gap-5">
      <DateRange />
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
