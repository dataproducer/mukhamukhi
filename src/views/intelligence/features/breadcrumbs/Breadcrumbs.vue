<script setup lang="ts">
import { Breadcrumbs } from '@/features/breadcrumbs'
import { useBreadcrumbsStore } from './useBreadcrumbsStore'

const breadcrumbsStore = useBreadcrumbsStore()
</script>

<template>
  <Breadcrumbs :breadcrumbs="breadcrumbsStore.breadcrumbs" />
</template>
