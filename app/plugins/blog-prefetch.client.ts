export default defineNuxtPlugin((nuxtApp) => {
  const store = useBlogStore()

  const prefetchCore = () => {
    const path = nuxtApp.$router.currentRoute.value.path
    if (!store.articlesLoaded && !store.articleError && !path.startsWith('/article/')) void store.fetchArticles()
    if (path !== '/' && path !== '/works') void store.fetchWorks()
  }

  const schedule = () => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean, effectiveType?: string } }).connection
    if (connection?.saveData || connection?.effectiveType?.includes('2g')) return
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(prefetchCore, { timeout: 1500 })
    } else {
      window.setTimeout(prefetchCore, 300)
    }
  }

  // 等待水合完成再读取缓存/发请求，避免服务端与客户端首帧不一致
  nuxtApp.hook('app:mounted', schedule)
})
