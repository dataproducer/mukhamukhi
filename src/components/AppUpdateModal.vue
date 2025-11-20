<script setup lang="ts">
const emit = defineEmits<{
  (event: 'refresh'): void
}>()

const handleRefresh = () => {
  emit('refresh')
}
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center" role="alert" aria-live="assertive">
    <div class="absolute inset-0 bg-black/50" aria-hidden="true"></div>
    <div class="relative z-10 w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl">
      <p class="text-lg font-semibold text-gray-900">A new DawnOS version is available.</p>
      <button type="button"
        class="mt-4 inline-flex items-center justify-center rounded-full bg-gray-900 px-6 py-2 text-sm font-semibold text-white transition hover:bg-gray-800 focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-gray-900"
        @click="handleRefresh">
        Refresh
      </button>
    </div>
  </div>
</template>
