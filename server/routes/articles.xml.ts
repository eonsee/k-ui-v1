import { readIndex } from '#shared/pagination'

export default defineCachedEventHandler(async event => {
  const config = useRuntimeConfig(event)
  const articles = await readIndex(async body => {
    const response = await $fetch<{
      code: number
      ok: boolean
      data: { list: { id: number }[], pages: number, total: number }
    }>('/api/web/bArticle/queryPage', {
      baseURL: config.apiBase, method: 'POST', body, timeout: 5000,
    })
    if (!response.ok || response.code !== 0) throw createError({ statusCode: 502 })
    return response.data
  })
  const origin = new URL(config.public.siteUrl).origin
  const urls = articles.filter(a => /^\d+$/.test(String(a.id)))
    .map(a => '<url><loc>' + origin + '/article/' + a.id + '</loc></url>')
  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  return '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + urls.join('') + '</urlset>'
}, { maxAge: 3600 })
