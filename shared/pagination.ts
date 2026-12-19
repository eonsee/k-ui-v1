type Page<T> = { list: T[], pages?: number, total?: number, pageSize?: number }

// 分类筛选、搜索和上下篇导航都依赖完整索引。只在第一页请求总数。
export async function readIndex<T extends { id: number }>(
  query: (params: { pageNum: number, pageSize: number, searchCount: boolean }) => Promise<Page<T>>,
) {
  const pageSize = 50
  const first = await query({ pageNum: 1, pageSize, searchCount: true })
  const pages = first.pages || Math.ceil((first.total || 0) / (first.pageSize || pageSize))
  const items = new Map(first.list.map(item => [item.id, item]))
  for (let pageNum = 2; pageNum <= pages; pageNum++) {
    const page = await query({ pageNum, pageSize, searchCount: false })
    const before = items.size
    for (const item of page.list) items.set(item.id, item)
    if (before === items.size) break
  }
  return [...items.values()]
}
