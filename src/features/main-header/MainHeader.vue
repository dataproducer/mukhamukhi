<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>
<template>
  <header>
    <img alt="Vue logo" class="logo" src="@/assets/logo.png" />

    <div class="wrapper">
      <nav>
        <RouterLink to="/">Home</RouterLink>
        <RouterLink to="/about">About</RouterLink>
      </nav>
    </div>
  </header>
</template>
