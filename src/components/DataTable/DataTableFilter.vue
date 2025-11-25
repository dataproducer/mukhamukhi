<script setup lang="ts">
import { ref } from 'vue'

import type { FilterItem } from './types'

defineProps<{ fields?: { key: string; label: string }[] }>()
const emit = defineEmits<{ filter: [search: FilterItem] }>()

const selectedField = ref<string>()
const search = ref('')

const handleSearch = () => emit('filter', { value: search.value, field: selectedField.value })
const resetSearch = () => {
  search.value = ''
  selectedField.value = undefined
  emit('filter', { value: search.value, field: selectedField.value })
}
</script>

<template>
  <div class="inline-flex items-center space-x-2">
    <select
      v-if="fields"
      v-model="selectedField"
      class="h-auto self-center border rounded px-2 py-1"
    >
      <option :value="undefined">All fields</option>
      <option v-for="field in fields" :key="field.key" :value="field.key">
        {{ field.label }}
      </option>
    </select>
    <div class="relative">
      <Input
        name="search"
        label="Search"
        v-model="search"
        placeholder="Search"
        @keypress.enter="handleSearch"
        class="h-auto w-[380px] bg-transparent px-2 py-2 pl-12 placeholder-gray-500 dark:placeholder-gray-400"
      />
      <div class="absolute left-2 top-[50%] translate-y-[-50%] transform">
        <Icon name="search" class="h-4 text-foreground" />
      </div>
      <div class="absolute right-2 top-[50%] translate-y-[-50%] transform" v-if="search">
        <button @click="resetSearch" class="h-6 w-6 text-foreground">x</button>
      </div>
    </div>
    <Button @click="handleSearch" size="sm" class="hidden">Apply</Button>
    <Button @click="resetSearch" size="sm" variant="ghost" class="hidden">Reset</Button>
  </div>
</template>
