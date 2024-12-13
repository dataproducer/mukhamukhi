<script setup lang="ts">
import { useBreadcrumbsStore } from './store'

const breadcrumbsStore = useBreadcrumbsStore()
</script>

<template>
  <nav class="contained border-b-[.5px] border-border border-b-solid">
    <ul class="h-13 inline-flex items-center gap-5">
      <li class="w-5">
        <router-link to="/"><HomeIcon class="h-5" /></router-link>
      </li>
      <li v-for="(breadcrumb, index) in breadcrumbsStore.breadcrumbs" :key="index">
        <router-link :to="breadcrumb.url" class="text-sm text-midnight">{{
          breadcrumb.label
        }}</router-link>
      </li>
    </ul>
  </nav>
</template>
