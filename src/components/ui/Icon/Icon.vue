<script setup lang="ts">
import { defineAsyncComponent, ref, markRaw } from 'vue'
import { pascalCase } from '@/utils/text'

const { name } = defineProps<{ name: string }>()

const iconComponent = ref(
  markRaw(defineAsyncComponent(() => import(`./icons/${pascalCase(name)}Icon.vue`))),
)
</script>

<template>
  <component :is="iconComponent" />
</template>
