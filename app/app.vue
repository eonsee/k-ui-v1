<template>
  <UApp>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>

<script setup lang="ts">
const route = useRoute()
const { siteUrl } = useRuntimeConfig().public
const canonical = computed(() => new URL(route.path.replace(/^\/+/, '/'), siteUrl).href)
useHead(() => ({
  link: [{ rel: 'canonical', href: canonical.value }],
  meta: [{ property: 'og:url', content: canonical.value }],
  bodyAttrs: {
    class: 'antialiased',
  },
}))
</script>
