export default defineNuxtPlugin(nuxtApp => {
  const { baiduId } = useRuntimeConfig().public
  if (import.meta.dev || !/^[a-f0-9]{32}$/i.test(baiduId)) return
  const host = window as Window & { _hmt?: unknown[][] }
  const queue = host._hmt ||= []
  useHead({ script: [{ src: 'https://hm.baidu.com/hm.js?' + baiduId, async: true }] })
  // 首次进入由统计脚本自动记录
  nuxtApp.hook('app:mounted', () => {
    nuxtApp.$router.afterEach((to, from, failure) => {
      if (!failure && to.fullPath !== from.fullPath) (host._hmt || queue).push(['_trackPageview', to.fullPath])
    })
  })
})
