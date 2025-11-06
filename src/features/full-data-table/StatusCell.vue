<script setup lang="ts">
export type StatusCellStatus = 'online' | 'offline' | null

defineProps<{
  status: StatusCellStatus
}>()

</script>
<template>
  <td>
    <div class="flex flex-col gap-2">
      <div
        class="h-6 min-w-16 flex items-center gap-[10px] rounded px-3 text-xs"
        :class="[status === 'online' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800']"
      >
        {{ status === 'online' ? 'Online' : 'Offline'}} 
      </div>
    </div>
  </td>
</template>
