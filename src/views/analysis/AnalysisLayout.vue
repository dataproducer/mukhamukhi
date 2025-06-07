<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import Leaf from './Leaf.vue'
import { Breadcrumbs } from '@/features/breadcrumbs'
const route = useRoute()

const layout = computed(() => route.meta.layout)
</script>
<template>
  <Breadcrumbs />
  <div class="max-h-full flex flex-grow flex-col overflow-hidden pb-8">
    <Leaf v-if="layout === 'Leaf'">
      <router-view />
    </Leaf>
    <template v-else>
      <router-view />
    </template>
  </div>
</template>
<style scoped></style>
