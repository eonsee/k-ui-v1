<template>
  <div class="app-container">
    <AppHeader />
    <main
      class="main-content"
      :class="{
        'main-content--home': route.path === '/',
        'main-content--fill': route.path === '/works',
      }"
    >
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts">
import AppHeader from '~/components/layout/AppHeader.vue'

const route = useRoute()
</script>
