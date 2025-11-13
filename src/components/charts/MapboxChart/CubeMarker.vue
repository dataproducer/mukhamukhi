<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  status: 'green' | 'red' | 'yellow' | 'blue'
}>()

const shadowClass = computed(() => ({
  'bg-green-500/70': props.status === 'green',
  'bg-red-500/70': props.status === 'red',
  'bg-yellow-300/70': props.status === 'yellow',
  'bg-blue-300/70': props.status === 'blue',
}))
</script>

<template>
  <div class="marker-container">
    <CubeIcon class="z-1" />
    <div class="oval-shadow z-0" :class="shadowClass"></div>
  </div>
</template>

<style scoped>
.marker-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  z-index: 1;
}

.oval-shadow {
  width: 40px;
  height: 15px;
  border-radius: 50%;
  position: absolute;
  top: 20px;
  filter: blur(3px);
  z-index: 0;
}
</style>
