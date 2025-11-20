<script setup lang="ts">
import { RouterView } from 'vue-router'

import AppUpdateModal from '@/components/AppUpdateModal.vue'
import { useVersionCheck } from '@/composables/useVersionCheck'

const { updateAvailable, refreshApp } = useVersionCheck()
</script>

<template>
  <RouterView />
  <AppUpdateModal v-if="updateAvailable" @refresh="refreshApp" />
</template>
