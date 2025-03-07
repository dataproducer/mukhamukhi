<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { BellIcon } from '@heroicons/vue/24/outline'
import { useStorage } from '@vueuse/core'
import { getInitials } from '@/utils/text'

const username = useStorage('auth_name', 'Pepe Juan Grillo')
const initials = getInitials(username.value)
const links = {
  '/overview': 'Overview',
  '/analysis': 'Analysis',
  '/intelligence': 'Intelligence',
}
</script>
<template>
  <header
    class="contained relative box-border h-[85px] w-full flex flex-none items-center justify-between gap-4 border-b-[.5px] border-border border-b-solid text-black dark:bg-black"
  >
    <div class="shrink-0">
      <RouterLink to="/"><img alt="Vue logo" class="logo" src="@/assets/logo.png" /></RouterLink>
    </div>

    <nav class="absolute left-1/2 h-full flex transform -translate-x-1/2 dark:text-titanium">
      <RouterLink
        v-for="(label, link) in links"
        :to="link"
        :key="link"
        class="flex cursor-pointer items-center px-7 font-bold underline-transparent hover:(border-b-2 border-eos-greenery)"
        active-class="border-eos-greenery border-b-2 dark:(text-white border-none)"
      >
        <span>{{ label }}</span>
      </RouterLink>
    </nav>

    <div class="flex shrink-0 items-center gap-7">
      <button class="h-6 w-6 cursor-pointer border-none bg-transparent p-0">
        <BellIcon class="h-6 w-6" />
      </button>
      <button
        class="h-10 min-w-10 flex cursor-pointer items-center justify-center rounded-full border-none bg-zinc p-2 text-2xl text-eos-forest font-bold"
      >
        {{ initials[0] }}
      </button>
    </div>
  </header>
</template>
