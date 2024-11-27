<script setup lang="ts">
import { RouterLink } from 'vue-router'
const links = {
  '/': 'Link 1',
  '/link-2': 'Link 2',
  '/link-3': 'Link 3',
}
</script>
<template>
  <header
    class="border-border relative box-border h-[85px] w-full flex items-center justify-between gap-4 border-b-[.5px] border-b-solid px-11"
  >
    <div class="shrink-0">
      <img alt="Vue logo" class="logo" src="@/assets/logo.png" />
    </div>

    <nav class="absolute left-1/2 h-full flex transform -translate-x-1/2">
      <RouterLink
        v-for="(label, link) in links"
        :to="link"
        :key="link"
        :exact="link === '/'"
        exact-active-class="border-accent border-b-solid"
        class="hover:border-accent flex cursor-pointer items-center px-7 text-black underline-transparent hover:(border-b-solid)"
      >
        <span>{{ label }}</span>
      </RouterLink>
    </nav>

    <div class="shrink-0">other thing</div>
  </header>
</template>
