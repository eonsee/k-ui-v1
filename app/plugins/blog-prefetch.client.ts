export default defineNuxtPlugin((nuxtApp) => {
  const store = useBlogStore()

  // 首屏渲染完成后利用空闲时间预热各导航页数据，切换时直接命中缓存
  const prefetchSecondary = () => {
    void Promise.all([
      store.fetchProfile(),
      store.fetchSkills(),
      store.fetchGrowthTimeline(),
      store.fetchHeatMapData(),
    ])
  }

  const prefetchCore = () => {
    void Promise.all([store.fetchArticles(), store.fetchWorks()]).finally(() => {
      window.setTimeout(prefetchSecondary, 600)
    })
  }

  const schedule = () => {
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(prefetchCore, { timeout: 1500 })
    } else {
      window.setTimeout(prefetchCore, 300)
    }
  }

  // 等待水合完成再读取缓存/发请求，避免服务端与客户端首帧不一致
  nuxtApp.hook('app:mounted', schedule)
})
