<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useDarkMode } from '@/composables/useDarkMode'

import { useCookies } from 'vue3-cookies'
import { getInitials } from '@/utils/text'

const { cookies } = useCookies()

const username = cookies.get('auth_name') || ''
const initials = getInitials(username)

const { toggleDarkMode } = useDarkMode()
const links = {
  '/overview': 'Overview',
  '/analysis': 'Analysis',
  '/intelligence': 'Intelligence',
}

const handleLogout = () => {
  // cookies.remove('auth_name')
  // cookies.remove('auth_token')
  window.location.href = '/logout'
}
</script>
<template>
  <header
    class="contained relative box-border h-[85px] w-full flex flex-none items-center justify-between gap-4 border-b-[.5px] border-border border-b-solid text-black dark:bg-[#052018]"
  >
    <div class="shrink-0">
      <RouterLink to="/"><img alt="Vue logo" class="logo" src="@/assets/logo.png" /></RouterLink>
    </div>

    <nav class="absolute left-1/2 h-full flex transform -translate-x-1/2 dark:text-titanium">
      <RouterLink
        v-for="(label, link) in links"
        :to="link"
        :key="link"
        v-slot="{ isActive }"
        class="flex cursor-pointer items-center font-bold underline-transparent"
      >
        <div
          class="h-full flex items-center border-b-2 px-7 hover:border-eos-greenery"
          :class="
            isActive
              ? 'border-eos-greenery dark:border-transparent dark:text-white'
              : 'border-transparent'
          "
        >
          <span>{{ label }}</span>
        </div>
      </RouterLink>
    </nav>

    <div class="flex shrink-0 items-center gap-7">
      <button
        class="h-10 w-10 flex items-center justify-center border border-border rounded-full text-foreground hover:text-clover"
        @click="toggleDarkMode"
      >
        <SunMoon class="h-7 w-7" />
      </button>
      <button
        class="border-border border h-10 min-w-10 flex cursor-pointer items-center justify-center rounded-full p-2 text-2xl text-eos-forest font-bold hover:text-clover dark:border-gray-500 dark:text-white hover:dark:text-clover"
      >
        {{ initials[0] }}
      </button>
      <button
        @click="handleLogout"
        class="dark:text-white hover:text-clover dark:hover:text-clover"
      >
        Logout
      </button>
    </div>
  </header>
</template>
