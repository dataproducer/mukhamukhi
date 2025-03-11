<script setup lang="ts">
const isFull = defineModel<boolean>('isFull', { default: false })
</script>

<template>
  <button class="aspect-square inline-flex" @click="isFull = !isFull">
    <ArrowsPointingInIcon v-if="isFull" />
    <ArrowsPointingOutIcon v-else />
  </button>
</template>
