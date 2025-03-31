<script setup lang="ts">
import { ref, markRaw, defineAsyncComponent } from 'vue'
import { pascalCase } from '@/utils/text'

const { name } = defineProps<{ name: string }>()

// const iconComponent = ref(
//   markRaw(defineAsyncComponent(() => import(`./icons/${pascalCase(name)}Icon.vue`))),
// )
const iconComponent = computed(() => `${pascalCase(name)}Icon.vue`)
</script>

<template>
  <component :is="iconComponent" />
</template>
