// 服务端等待首屏数据，客户端切页先完成视图过渡，避免接口延迟冻结旧页面。
export function usePageLoad(key: string, load: () => Promise<void>) {
  return callOnce(key, () => {
    if (import.meta.server) return load()
    void load()
  }, { mode: 'navigation' })
}
