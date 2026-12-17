<template>
  <UApp>
    <div class="error-page">
      <UEmpty
        icon="i-lucide-file-question"
        :title="isNotFound ? '页面不存在' : '页面出错了'"
        :description="isNotFound ? '你访问的页面可能已被移动或删除' : '服务暂时不可用，请稍后再试'"
        :actions="[
          {
            label: '返回首页',
            icon: 'i-lucide-arrow-left',
            color: 'primary',
            variant: 'soft',
            size: 'lg',
            onClick: () => clearError({ redirect: '/' }),
          },
        ]"
      />
    </div>
  </UApp>
</template>

<script setup lang="ts">
const props = defineProps<{
  error: { statusCode?: number; statusMessage?: string; message?: string }
}>()

const isNotFound = computed(() => props.error?.statusCode === 404)

useHead(() => ({
  title: isNotFound.value ? '页面不存在 - 马业坤' : '页面出错了 - 马业坤',
}))
</script>

<style scoped>
.error-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 70vh;
  padding: 40px 24px;
  text-align: center;
  color: var(--text-tertiary);
}
</style>
