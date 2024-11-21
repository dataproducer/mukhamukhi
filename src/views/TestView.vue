<script setup lang="ts">
import { useApi } from '@/composables/useApi'

const { request, error, loading, data } = useApi()

const fetchTodos = async () => {
  await request('get', '/todos')
}
</script>

<template>
  <div>
    <button @click="fetchTodos" :disabled="loading">Fetch Todos</button>
    <div v-if="loading">Loading...</div>
    <div v-if="error">Error: {{ error }}</div>
    <pre v-if="data">{{ data }}</pre>
  </div>
</template>
