<script setup lang="ts">
import { computed } from 'vue'
import useNamePlateCard from './useNamePlateCard'

const { nameplateEnergy, isLoading, error } = useNamePlateCard()

const card = computed(() => ({
  title: 'Nameplate Energy',
  value: nameplateEnergy.value,
  unit: 'MWh',
}))
</script>
<template>
  <ValueCard :card="card" v-if="!error" :isLoading="isLoading" class="h-[125px]" />
</template>
