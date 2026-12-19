<template>
  <div class="article-detail-page">
    <!-- Article Found -->
    <div v-if="article" class="article-doc-page">
      <!-- 左侧：文章树 -->
      <aside class="doc-sidebar" aria-label="文章导航">
        <div class="doc-sidebar-inner">
          <div class="doc-search">
            <input
              ref="filterInput"
              v-model="sidebarFilter"
              type="search"
              class="doc-search-input"
              placeholder="筛选文章…"
              aria-label="筛选导航"
              autocomplete="off"
            />
            <kbd class="doc-search-kbd" aria-hidden="true">/</kbd>
          </div>

          <nav ref="tree" class="doc-tree" @scroll="treeScroll = tree?.scrollTop ?? 0">
            <ULink to="/" raw class="doc-tree-home">首页</ULink>

            <details
              v-for="group in filteredGroups"
              :key="group.name"
              class="doc-tree-group"
              :open="isGroupOpen(group)"
              @toggle="onGroupToggle(group, $event)"
            >
              <summary :class="{ 'is-active': group.articles.some(item => item.id === article?.id) }">
                <span class="doc-tree-name">{{ group.name }}</span>
                <ChevronRight class="doc-tree-caret" :size="14" :stroke-width="2" aria-hidden="true" />
              </summary>
              <ul>
                <li v-for="item in group.articles" :key="item.id">
                  <ULink
                    :to="`/article/${item.id}`"
                    raw
                    class="doc-tree-link"
                    :class="{ 'is-current': item.id === article.id }"
                    :aria-current="item.id === article.id ? 'page' : undefined"
                  >
                    {{ item.title }}
                  </ULink>
                </li>
              </ul>
            </details>
          </nav>
        </div>
      </aside>

      <!-- 中间：正文 -->
      <div class="doc-main vt-content">
        <div class="doc-main-inner">
          <UBreadcrumb class="doc-breadcrumb" :items="breadcrumbItems" />

          <header class="doc-header">
            <h1 class="doc-title">{{ article.title }}</h1>
            <p v-if="showSummary" class="doc-summary">{{ article.summary }}</p>
          </header>

          <div class="doc-meta">
            <time :datetime="article.createdAt">{{ formatDate(article.createdAt) }}</time>
            <span v-if="article.category" class="doc-cat">{{ article.category }}</span>
            <UButton
              class="doc-share"
              color="neutral"
              variant="ghost"
              size="sm"
              icon="i-lucide-share-2"
              label="分享"
              aria-label="分享"
              title="分享"
              @click="shareArticle"
            />
          </div>

          <!-- 移动端目录 -->
          <div v-if="tocEntries.length" class="doc-mobile-toc">
            <USelect
              class="doc-mobile-toc-select"
              :model-value="activeHeadingId"
              :items="tocSelectItems"
              placeholder="本页目录"
              aria-label="本页目录"
              @update:model-value="onMobileTocSelect"
            />
          </div>

          <!-- eslint-disable-next-line vue/no-v-html -->
          <article class="article-content" @click="copyCode" v-html="renderedContent"></article>

          <!-- 上/下一篇 -->
          <nav v-if="prevArticle || nextArticle" class="article-nav" aria-label="文章导航">
            <ULink
              v-if="prevArticle"
              :to="`/article/${prevArticle.id}`"
              raw
              class="article-nav-link prev"
            >
              <span class="article-nav-label">
                <ChevronLeft :size="14" />
                上一篇
              </span>
              <span class="article-nav-title">{{ prevArticle.title }}</span>
            </ULink>
            <span v-else class="article-nav-empty" aria-hidden="true"></span>

            <ULink
              v-if="nextArticle"
              :to="`/article/${nextArticle.id}`"
              raw
              class="article-nav-link next"
            >
              <span class="article-nav-label">
                下一篇
                <ChevronRight :size="14" />
              </span>
              <span class="article-nav-title">{{ nextArticle.title }}</span>
            </ULink>
            <span v-else class="article-nav-empty" aria-hidden="true"></span>
          </nav>
        </div>
      </div>

      <!-- 右侧：本页目录 -->
      <aside v-if="tocEntries.length" class="doc-toc" aria-label="本页目录">
        <div class="doc-toc-inner">
          <h2 class="doc-toc-title">本页目录</h2>
          <nav ref="tocNavRef" class="doc-toc-nav">
            <svg class="doc-toc-rail-svg" aria-hidden="true">
              <path
                ref="tocRailPath"
                class="doc-toc-rail-active"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
              />
            </svg>
            <ul class="doc-toc-list">
              <li v-for="(entry, index) in tocEntries" :key="entry.id">
                <ULink
                  raw
                  :href="`#${entry.id}`"
                  class="doc-toc-link"
                  :class="{ 'is-active': entry.id === activeHeadingId, 'is-sub': entry.level === 3 }"
                  :aria-current="entry.id === activeHeadingId ? 'true' : undefined"
                  @click.prevent="scrollToHeading(entry.id)"
                >
                  <span class="doc-toc-text">{{ entry.text }}</span>
                  <span class="doc-toc-text doc-toc-text-bold" aria-hidden="true">{{ entry.text }}</span>
                </ULink>
                <svg
                  v-if="entry.level === 2 && tocEntries[index + 1]?.level === 3"
                  class="doc-toc-elbow"
                  viewBox="0 0 16 8"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  vector-effect="non-scaling-stroke"
                >
                  <path d="M0 0 C0 4 16 4 16 8" />
                </svg>
                <svg
                  v-else-if="
                    entry.level === 3 &&
                    tocEntries[index + 1] &&
                    tocEntries[index + 1]!.level !== 3
                  "
                  class="doc-toc-elbow"
                  viewBox="0 0 16 8"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  vector-effect="non-scaling-stroke"
                >
                  <path d="M16 0 C16 4 0 4 0 8" />
                </svg>
              </li>
            </ul>
          </nav>
        </div>
      </aside>
    </div>

    <!-- Loading -->
    <div v-else-if="articleLoading" class="not-found vt-content">
      <div class="container">
        <div class="loading-spinner"></div>
        <p>加载中...</p>
      </div>
    </div>

    <div v-else-if="error" class="not-found vt-content">
      <UEmpty title="正文加载失败" description="暂时无法连接到文章服务">
        <UButton label="重新加载" variant="soft" @click="refresh()" />
      </UEmpty>
    </div>
    <!-- Not Found -->
    <div v-else class="not-found vt-content">
      <UEmpty
        icon="i-lucide-file-question"
        title="文章不存在"
        description="该文章可能已被删除或移除"
        :actions="[
          {
            label: '返回文章列表',
            icon: 'i-lucide-arrow-left',
            color: 'primary',
            variant: 'soft',
            to: '/articles',
          },
        ]"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js/lib/core'
import bash from 'highlight.js/lib/languages/bash'
import c from 'highlight.js/lib/languages/c'
import cpp from 'highlight.js/lib/languages/cpp'
import csharp from 'highlight.js/lib/languages/csharp'
import css from 'highlight.js/lib/languages/css'
import diff from 'highlight.js/lib/languages/diff'
import dockerfile from 'highlight.js/lib/languages/dockerfile'
import dos from 'highlight.js/lib/languages/dos'
import go from 'highlight.js/lib/languages/go'
import ini from 'highlight.js/lib/languages/ini'
import java from 'highlight.js/lib/languages/java'
import javascript from 'highlight.js/lib/languages/javascript'
import json from 'highlight.js/lib/languages/json'
import markdown from 'highlight.js/lib/languages/markdown'
import nginx from 'highlight.js/lib/languages/nginx'
import php from 'highlight.js/lib/languages/php'
import plaintext from 'highlight.js/lib/languages/plaintext'
import powershell from 'highlight.js/lib/languages/powershell'
import properties from 'highlight.js/lib/languages/properties'
import python from 'highlight.js/lib/languages/python'
import rust from 'highlight.js/lib/languages/rust'
import sql from 'highlight.js/lib/languages/sql'
import typescript from 'highlight.js/lib/languages/typescript'
import xml from 'highlight.js/lib/languages/xml'
import yaml from 'highlight.js/lib/languages/yaml'
import 'highlight.js/styles/github.css'
import type { Article } from '~/types'

hljs.registerLanguage('bash', bash)
hljs.registerLanguage('c', c)
hljs.registerLanguage('cpp', cpp)
hljs.registerLanguage('csharp', csharp)
hljs.registerLanguage('css', css)
hljs.registerLanguage('diff', diff)
hljs.registerLanguage('dockerfile', dockerfile)
hljs.registerLanguage('dos', dos)
hljs.registerLanguage('go', go)
hljs.registerLanguage('ini', ini)
hljs.registerLanguage('java', java)
hljs.registerLanguage('javascript', javascript)
hljs.registerLanguage('json', json)
hljs.registerLanguage('markdown', markdown)
hljs.registerLanguage('nginx', nginx)
hljs.registerLanguage('php', php)
hljs.registerLanguage('plaintext', plaintext)
hljs.registerLanguage('powershell', powershell)
hljs.registerLanguage('properties', properties)
hljs.registerLanguage('python', python)
hljs.registerLanguage('rust', rust)
hljs.registerLanguage('sql', sql)
hljs.registerLanguage('typescript', typescript)
hljs.registerLanguage('xml', xml)
hljs.registerLanguage('yaml', yaml)

const route = useRoute()
definePageMeta({ key: route => route.path })
const blogStore = useBlogStore()

const id = String(route.params.id)
if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) {
  throw createError({ statusCode: 404, statusMessage: 'Article not found' })
}
const { siteUrl } = useRuntimeConfig().public
const { data: article, error, status: articleStatus, refresh } = await useAsyncData(
  'article:' + id,
  async () => {
    const detail = await blogStore.fetchArticleDetail(id)
    if (!detail) throw createError({ statusCode: 404, statusMessage: 'Article not found' })
    return detail
  },
)
if (error.value?.statusCode === 404) {
  throw createError({ statusCode: 404, statusMessage: 'Article not found', fatal: import.meta.client })
}
if (import.meta.server && error.value) setResponseStatus(502)
const articleLoading = computed(() => articleStatus.value === 'pending')
const breadcrumbItems = computed(() => {
  const current = article.value
  if (!current) return []
  return [
    { label: '首页', to: '/' },
    ...(current.category ? [{ label: current.category }] : []),
    { label: current.title, class: 'doc-crumb-title' },
  ]
})

const shareImage = computed(() => {
  try {
    const image = new URL(article.value?.cover || '/favicon.png', siteUrl)
    if (['http:', 'https:'].includes(image.protocol)) return image.href
  } catch { /* 封面地址无效时使用站点图标 */ }
  return new URL('/favicon.png', siteUrl).href
})

useSeoMeta({
  title: () => article.value ? article.value.title + ' - 马业坤' : '马业坤-文章详情',
  description: () => article.value?.summary || article.value?.title,
  ogTitle: () => article.value?.title,
  ogDescription: () => article.value?.summary || article.value?.title,
  ogType: 'article',
  ogImage: shareImage,
  robots: () => error.value ? 'noindex' : 'index,follow',
})

// ============ 左侧文章树 ============
// Nuxt 按路径重建详情页，同一轮文章阅读保留筛选与分组。
const sidebarFilter = useState('article:filter', () => '')
const tree = ref<HTMLElement | null>(null)
const treeScroll = useState('article:tree-scroll', () => 0)
const filterInput = ref<HTMLInputElement | null>(null)

// 分组默认收起，只展开当前文章所在分组
const openGroups = useState<Record<string, boolean>>('article:groups', () => ({}))

onBeforeRouteLeave(to => {
  if (!to.path.startsWith('/article/')) {
    sidebarFilter.value = ''
    openGroups.value = {}
    treeScroll.value = 0
  }
})

const isGroupOpen = (group: { name: string }) =>
  sidebarFilter.value.trim() !== '' || openGroups.value[group.name] === true

const onGroupToggle = (group: { name: string }, event: Event) => {
  if (sidebarFilter.value.trim()) return
  openGroups.value[group.name] = (event.target as HTMLDetailsElement).open
}

watch(article, current => {
  if (current) openGroups.value[current.category || '未分类'] = true
}, { immediate: true })

// 按分类分组；当前文章不在列表里时补在最前，保证导航可见
const groupedArticles = computed(() => {
  const list = [...blogStore.allArticles]
  const current = article.value
  if (current && !list.some(item => item.id === current.id)) {
    list.unshift(current)
  }
  const map = new Map<string, Article[]>()
  for (const item of list) {
    const group = item.category || '未分类'
    const bucket = map.get(group)
    if (bucket) bucket.push(item)
    else map.set(group, [item])
  }
  return Array.from(map, ([name, articles]) => ({ name, articles }))
})

const filteredGroups = computed(() => {
  const keyword = sidebarFilter.value.trim().toLowerCase()
  if (!keyword) return groupedArticles.value
  return groupedArticles.value
    .map(group => ({
      ...group,
      articles: group.articles.filter(item => item.title.toLowerCase().includes(keyword)),
    }))
    .filter(group => group.articles.length > 0)
})

// ============ 正文渲染与目录 ============
const md: MarkdownIt = new MarkdownIt({
  html: false,
  linkify: true,
  typographer: true,
  highlight(str, lang) {
    let code = md.utils.escapeHtml(str)
    if (lang && hljs.getLanguage(lang)) {
      try {
        code = hljs.highlight(str, { language: lang, ignoreIllegals: true }).value
      } catch (e) {
        console.error(e)
      }
    }

    return `<div class="code-block"><div class="code-header"><span class="code-lang">${md.utils.escapeHtml(lang || 'code')}</span></div><button class="copy-btn" type="button" aria-label="复制代码">复制</button><pre class="hljs"><code>${code}</code></pre></div>`
  },
})

interface TocEntry {
  id: string
  text: string
  level: number
}

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\w一-龥-]/g, '') || 'section'

const stripInlineMarkup = (text: string) =>
  text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_~`]/g, '')
    .trim()

// 摘要与标题重复时不再展示
const showSummary = computed(() => {
  const current = article.value
  if (!current) return false
  const summary = (current.summary || '').trim()
  const title = (current.title || '').trim()
  return summary.length > 0 && summary !== title
})

// 正文开头常重复一遍标题，渲染前去掉这行 H1
const contentBody = computed(() => {
  const current = article.value
  if (!current) return ''
  const title = (current.title || '').trim()
  return current.content.replace(/^\s*#\s+(.+?)\s*(?:\r?\n|$)/, (match, heading) => {
    return title && String(heading).trim() === title ? '' : match
  })
})

// 一次解析同时生成正文 HTML 与目录，标题 id 保持一致
const doc = computed(() => {
  const tokens = md.parse(contentBody.value, {})
  const toc: TocEntry[] = []
  const usedSlugs = new Map<string, number>()

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i]!
    if (token.type !== 'heading_open') continue
    const inline = tokens[i + 1]
    const rawText = (inline?.content || '').trim()
    if (!rawText) continue

    const base = slugify(rawText)
    const count = usedSlugs.get(base) ?? 0
    usedSlugs.set(base, count + 1)
    const id = count === 0 ? base : `${base}-${count}`
    token.attrSet('id', id)

    const level = Number(token.tag.slice(1))
    if (level === 2 || level === 3) {
      toc.push({ id, text: stripInlineMarkup(rawText), level })
    }
  }

  return { html: md.renderer.render(tokens, md.options, {}), toc }
})

const renderedContent = computed(() => doc.value.html)
const tocEntries = computed(() => doc.value.toc)

const tocSelectItems = computed(() =>
  tocEntries.value.map(entry => ({
    label: entry.level === 3 ? `　${entry.text}` : entry.text,
    value: entry.id,
  })),
)

// ============ 目录高亮 ============
const activeHeadingId = ref('')
let spyRaf = 0

const updateActiveHeading = () => {
  const headings = document.querySelectorAll<HTMLElement>('.article-content :is(h2, h3)[id]')
  if (!headings.length) {
    activeHeadingId.value = ''
    return
  }
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
    activeHeadingId.value = headings[headings.length - 1]!.id
    return
  }
  let current = headings[0]!.id
  for (const heading of headings) {
    if (heading.getBoundingClientRect().top <= 120) {
      current = heading.id
    } else {
      break
    }
  }
  activeHeadingId.value = current
}

const onScroll = () => {
  if (spyRaf) return
  spyRaf = requestAnimationFrame(() => {
    spyRaf = 0
    updateActiveHeading()
  })
}

const scrollToHeading = (id: string) => {
  const el = document.getElementById(id)
  if (!el) return
  const tocHeight = document.querySelector('.doc-mobile-toc')?.getBoundingClientRect().height || 0
  const top = el.getBoundingClientRect().top + window.scrollY - 88 - tocHeight
  window.scrollTo({ top, behavior: 'smooth' })
  activeHeadingId.value = id
}

const onMobileTocSelect = (value: unknown) => {
  const id = String(value || '')
  if (id) scrollToHeading(id)
}

watch(tocEntries, () => {
  nextTick(() => {
    updateActiveHeading()
    updateTocRail()
  })
})

// 本页目录轨道：SVG 路径 + dash 偏移，当前项沿轨道（含弧线）连续滑过
const tocNavRef = ref<HTMLElement | null>(null)
const tocRailPath = ref<SVGPathElement | null>(null)
let tocRailSegments: { start: number; end: number }[] = []
let tocRailReady = false
let tocActiveIndex = -1

const SVG_NS = 'http://www.w3.org/2000/svg'

// 用浏览器自身测量弧形长度，避免数值积分误差导致指示条偏移
const measurePathLength = (d: string) => {
  const svg = tocRailPath.value?.ownerSVGElement
  if (!svg) return 0
  let meas = svg.querySelector<SVGPathElement>('.doc-toc-rail-measure')
  if (!meas) {
    meas = document.createElementNS(SVG_NS, 'path')
    meas.setAttribute('class', 'doc-toc-rail-measure')
    meas.setAttribute('fill', 'none')
    meas.setAttribute('stroke', 'none')
    svg.appendChild(meas)
  }
  meas.setAttribute('d', d)
  return meas.getTotalLength()
}

const buildTocRail = (): number => {
  const nav = tocNavRef.value
  const path = tocRailPath.value
  tocRailSegments = []
  if (!nav || !path) return 0

  const links = [...nav.querySelectorAll<HTMLElement>('.doc-toc-link')]
  if (!links.length) {
    path.setAttribute('d', '')
    return 0
  }

  const xs = links.map(link => link.offsetLeft + 1)
  const tops = links.map(link => link.offsetTop)
  const heights = links.map(link => link.offsetHeight)

  let d = `M ${xs[0]} ${tops[0]}`
  let length = 0

  for (let i = 0; i < links.length; i++) {
    const start = length
    const bottom = tops[i]! + heights[i]!
    d += ` L ${xs[i]} ${bottom}`
    length += heights[i]!
    tocRailSegments.push({ start, end: length })

    const next = i + 1
    if (next < links.length) {
      const nx = xs[next]!
      const ny = tops[next]!
      if (nx !== xs[i]) {
        const midY = (bottom + ny) / 2
        const curve = `C ${xs[i]} ${midY} ${nx} ${midY} ${nx} ${ny}`
        d += ` ${curve}`
        length += measurePathLength(`M ${xs[i]} ${bottom} ${curve}`)
      } else if (ny > bottom) {
        d += ` L ${nx} ${ny}`
        length += ny - bottom
      }
    }
  }

  path.setAttribute('d', d)
  return path.getTotalLength()
}

const updateTocRail = () => {
  const path = tocRailPath.value
  const nav = tocNavRef.value
  if (!path) return

  const previousD = path.getAttribute('d')
  const total = buildTocRail()
  const layoutChanged = previousD !== path.getAttribute('d')
  if (layoutChanged && tocRailReady) {
    path.removeAttribute('data-ready')
    tocRailReady = false
    tocActiveIndex = -1
  }

  const index = tocEntries.value.findIndex(entry => entry.id === activeHeadingId.value)
  const segment = tocRailSegments[index]
  if (!segment || !total) {
    path.style.opacity = '0'
    return
  }

  path.style.opacity = '1'
  path.setAttribute('stroke-dasharray', `${segment.end - segment.start} ${total}`)
  path.setAttribute('stroke-dashoffset', `${-segment.start}`)

  const activeLink = nav?.querySelectorAll<HTMLElement>('.doc-toc-link')[index]
  if (activeLink && index !== tocActiveIndex) {
    tocActiveIndex = index
    const scroller = activeLink.closest<HTMLElement>('.doc-toc-inner')
    if (scroller && scroller.scrollHeight > scroller.clientHeight) {
      const linkRect = activeLink.getBoundingClientRect()
      const scrollerRect = scroller.getBoundingClientRect()
      if (linkRect.top < scrollerRect.top + 8) {
        scroller.scrollBy({ top: linkRect.top - scrollerRect.top - 8, behavior: 'smooth' })
      } else if (linkRect.bottom > scrollerRect.bottom - 8) {
        scroller.scrollBy({ top: linkRect.bottom - scrollerRect.bottom + 8, behavior: 'smooth' })
      }
    }
  }

  if (!tocRailReady) {
    tocRailReady = true
    requestAnimationFrame(() => path.setAttribute('data-ready', 'true'))
  }
}

watch(activeHeadingId, updateTocRail, { flush: 'post' })

const onResize = () => updateTocRail()

// ============ 键盘快捷键：/ 聚焦筛选 ============
const onKeydown = (event: KeyboardEvent) => {
  if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return
  const target = event.target as HTMLElement | null
  const tag = target?.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) return
  if (!filterInput.value?.offsetWidth) return
  event.preventDefault()
  filterInput.value.focus()
}

// ============ 日期与上一篇/下一篇 ============
const formatDate = (value: string) => {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!match) return value
  return `${match[1]}年${Number(match[2])}月${Number(match[3])}日`
}

const prevNextArticles = computed(() => {
  if (!article.value) return { prev: null, next: null }
  return blogStore.getPrevNextArticles(article.value.id)
})

const prevArticle = computed(() => prevNextArticles.value.prev)
const nextArticle = computed(() => prevNextArticles.value.next)

// 分享：支持系统分享面板时直接调起，否则复制链接
const toast = useToast()
const shareArticle = async () => {
  try {
    if (!navigator.share) {
      await navigator.clipboard.writeText(window.location.href)
      toast.add({ title: '文章链接已复制' })
      return
    }
    await navigator.share({
      title: article.value?.title,
      text: article.value?.summary,
      url: window.location.href,
    })
  } catch (e) {
    if ((e as Error).name !== 'AbortError') toast.add({ title: '分享失败，请复制地址栏链接' })
  }
}

const copyCode = async (event: MouseEvent) => {
  const button = (event.target as Element).closest('.copy-btn')
  const code = button?.closest('.code-block')?.querySelector('code')
  if (!button || !code) return
  try {
    await navigator.clipboard.writeText(code.textContent || '')
    button.textContent = '已复制'
  } catch {
    button.textContent = '复制失败'
  }
  setTimeout(() => { button.textContent = '复制' }, 2000)
}

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('resize', onResize)

  // 文章树不阻塞正文首屏
  if (tree.value) tree.value.scrollTop = treeScroll.value
  void blogStore.fetchArticles()
  nextTick(updateActiveHeading)
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('resize', onResize)
  if (spyRaf) cancelAnimationFrame(spyRaf)
})

</script>

<style scoped>
.article-doc-page {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: start;
}

/* ============ 左侧文章树 ============ */
.doc-sidebar {
  display: none;
}

.doc-sidebar-inner {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 20px 16px 32px;
}

.doc-search {
  position: relative;
  margin-bottom: 12px;
}

.doc-search-input {
  width: 100%;
  line-height: inherit;
  padding: 7px 32px 7px 12px;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  background: var(--bg-primary);
  font-family: inherit;
  font-size: 0.875rem;
  color: var(--text-primary);
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.doc-search-input::placeholder {
  color: var(--text-tertiary);
}

.doc-search-input:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(6, 182, 212, 0.14);
}

.doc-search-kbd {
  position: absolute;
  top: 50%;
  right: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  border: 1px solid var(--border-color);
  border-radius: 4px;
  background: var(--bg-secondary);
  font-family: var(--font-mono);
  font-size: 0.6875rem;
  color: var(--text-tertiary);
  transform: translateY(-50%);
  pointer-events: none;
}

.doc-tree {
  display: flex;
  flex-direction: column;
  gap: 2px;
  overflow-y: auto;
  min-height: 0;
  scrollbar-width: thin;
}

.doc-tree-home,
.doc-tree-link {
  display: block;
  padding: 4px 12px;
  border-radius: 8px;
  font-size: 0.875rem;
  line-height: 1.5;
  color: var(--text-secondary);
  transition: background-color 0.15s ease, color 0.15s ease;
  -webkit-tap-highlight-color: transparent;
}

.doc-tree-home {
  font-weight: 500;
  color: var(--text-primary);
}

.doc-tree-group summary {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text-primary);
  cursor: pointer;
  list-style: none;
  user-select: none;
  transition: background-color 0.15s ease;
}

.doc-tree-group summary::-webkit-details-marker {
  display: none;
}

.doc-tree-group summary.is-active {
  color: var(--text-primary);
}

.doc-tree-name {
  min-width: 0;
}

.doc-tree-caret {
  margin-left: auto;
  flex: none;
  color: var(--text-tertiary);
  transition: transform 0.2s ease, color 0.2s ease;
}

.doc-tree-group[open] > summary .doc-tree-caret {
  transform: rotate(90deg);
}

/* 展开分组下的子项：左侧一条细引导线 */
.doc-tree-group ul {
  list-style: none;
  margin: 2px 0 8px 12px;
  padding: 0 0 0 8px;
  border-left: 1px solid var(--border-color);
}

.doc-tree-link {
  font-weight: 400;
}

.doc-tree-link.is-current {
  background: rgba(15, 23, 42, 0.07);
  color: var(--text-primary);
  font-weight: 500;
}

.dark .doc-tree-link.is-current {
  background: rgba(248, 250, 252, 0.08);
}

@media (hover: hover) and (pointer: fine) {
  .doc-tree-home:hover,
  .doc-tree-group summary:hover {
    background: var(--bg-secondary);
  }

  .doc-tree-link:hover {
    background: var(--bg-secondary);
    color: var(--text-primary);
  }
}

/* ============ 中间正文 ============ */
.doc-main {
  min-width: 0;
}

.doc-main-inner {
  max-width: 54rem;
  margin: 0 auto;
  padding: 24px 24px 64px;
}

.doc-breadcrumb {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--text-tertiary);
}

.doc-breadcrumb :deep(ol),
.doc-breadcrumb :deep(li) {
  min-width: 0;
  max-width: 100%;
}

.doc-breadcrumb :deep(ol) {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.doc-breadcrumb :deep(li) {
  display: flex;
  align-items: center;
  gap: 6px;
}

.doc-breadcrumb :deep(a) {
  color: var(--text-tertiary);
}

.doc-breadcrumb :deep(a:hover) {
  color: var(--text-primary);
}

.doc-breadcrumb :deep([data-slot='link']) {
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--text-tertiary);
}

.doc-breadcrumb :deep(li:last-child [data-slot='link']) {
  color: var(--text-secondary);
}

.doc-breadcrumb :deep(.doc-crumb-title) {
  max-width: min(22rem, 100%);
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.doc-header {
  margin-top: 24px;
}

.doc-title {
  font-size: 2.25rem;
  font-weight: 600;
  line-height: 1.22;
  letter-spacing: -0.025em;
  color: var(--text-primary);
  text-wrap: balance;
  overflow-wrap: anywhere;
}

.doc-summary {
  margin: 10px 0 0;
  font-size: 1rem;
  line-height: 1.7;
  color: var(--text-tertiary);
  text-wrap: pretty;
}

.doc-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border-color);
  font-size: 0.875rem;
  color: var(--text-tertiary);
}

.doc-cat {
  padding: 2px 8px;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-full);
  font-size: 0.75rem;
}

.doc-share {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-left: auto;
  padding: 5px 10px;
  border-radius: 6px;
  font-size: 0.8125rem;
  color: var(--text-tertiary);
  transition: background-color 0.15s ease, color 0.15s ease;
  -webkit-tap-highlight-color: transparent;
}

@media (hover: hover) and (pointer: fine) {
  .doc-share:hover {
    background: var(--bg-secondary);
    color: var(--text-primary);
  }
}

/* 移动端目录 */
.doc-mobile-toc {
  position: sticky;
  top: 64px;
  z-index: 20;
  margin: 0 -12px;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.88);
  -webkit-backdrop-filter: blur(12px);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border-color);
}

.dark .doc-mobile-toc {
  background: rgba(0, 0, 0, 0.88);
}

.doc-mobile-toc :deep(.doc-mobile-toc-select) {
  width: 100%;
  padding: 9px 12px;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  background: var(--bg-primary);
  font-family: inherit;
  font-size: 0.875rem;
  color: var(--text-primary);
  appearance: none;
}

/* 正文：排版对标 Nuxt UI docs 模板 */
.article-content {
  width: 100%;
  min-width: 0;
  margin-top: 24px;
  font-size: 1rem;
  line-height: 1.75;
  color: var(--ui-text);
  overflow-wrap: break-word;
}

.article-content :deep(> :first-child) {
  margin-top: 0;
}

.article-content :deep(> :last-child) {
  margin-bottom: 0;
}

.article-content :deep(h1),
.article-content :deep(h2),
.article-content :deep(h3),
.article-content :deep(h4) {
  scroll-margin-top: 88px;
  color: var(--ui-text-highlighted);
  font-weight: 700;
}

.article-content :deep(h1) {
  margin: 40px 0 32px;
  font-size: 2.25rem;
}

.article-content :deep(h2) {
  margin: 48px 0 24px;
  font-size: 1.5rem;
}

.article-content :deep(h3) {
  margin: 32px 0 12px;
  font-size: 1.25rem;
}

.article-content :deep(h4) {
  margin: 24px 0 8px;
  font-size: 1.125rem;
}

.article-content :deep(p) {
  margin: 20px 0;
  line-height: 1.75;
  text-wrap: pretty;
}

/* 代码块：浅色/深色跟随主题，单一边框 + 悬浮复制按钮 */
.article-content :deep(.code-block) {
  position: relative;
  margin: 20px 0;
  border-radius: calc(var(--ui-radius) * 1.5);
  overflow: hidden;
}

.article-content :deep(.code-header) {
  display: flex;
  align-items: center;
  padding: 10px 16px;
  border: 1px solid var(--ui-border-muted);
  border-bottom: 0;
  border-radius: calc(var(--ui-radius) * 1.5) calc(var(--ui-radius) * 1.5) 0 0;
  background: var(--ui-bg);
}

.article-content :deep(.code-lang) {
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 1rem;
  letter-spacing: 0.04em;
  color: var(--ui-text-muted);
  text-transform: uppercase;
}

.article-content :deep(.copy-btn) {
  position: absolute;
  top: 10px;
  right: 12px;
  padding: 3px 8px;
  border: 1px solid var(--ui-border-muted);
  border-radius: calc(var(--ui-radius) * 1.5);
  background: var(--ui-bg);
  color: var(--ui-text-muted);
  font-size: 0.75rem;
  line-height: 1.25rem;
  opacity: 0;
  transition: opacity 0.2s ease, color 0.2s ease, border-color 0.2s ease;
}

.article-content :deep(.code-block:hover .copy-btn),
.article-content :deep(.copy-btn:focus-visible) {
  opacity: 1;
}

@media (hover: none) {
  .article-content :deep(.copy-btn) {
    opacity: 1;
  }
}

.article-content :deep(.copy-btn:hover) {
  border-color: var(--primary-color);
  color: var(--primary-color);
}

.article-content :deep(pre.hljs) {
  margin: 0;
  padding: 12px 16px;
  border: 1px solid var(--ui-border-muted);
  border-radius: 0 0 calc(var(--ui-radius) * 1.5) calc(var(--ui-radius) * 1.5);
  background: var(--ui-bg-muted);
  overflow-x: auto;
}

.article-content :deep(pre code) {
  font-family: var(--font-mono);
  font-size: 0.875rem;
  line-height: 1.75;
}

.article-content :deep(code:not(pre code)) {
  padding: 2px 6px;
  border: 1px solid var(--ui-border-muted);
  border-radius: calc(var(--ui-radius) * 1.5);
  background: var(--ui-bg-muted);
  color: var(--ui-text-highlighted);
  font-family: var(--font-mono);
  font-size: 0.875rem;
  font-weight: 500;
}

/* 引用：左侧竖线 + 斜体，无底色 */
.article-content :deep(blockquote) {
  margin: 20px 0;
  padding-left: 16px;
  border-left: 4px solid var(--ui-border-accented);
  font-style: italic;
}

.article-content :deep(ul),
.article-content :deep(ol) {
  margin: 20px 0;
  padding-left: 24px;
}

.article-content :deep(ul) {
  list-style: disc;
}

.article-content :deep(ol) {
  list-style: decimal;
}

.article-content :deep(li) {
  margin: 6px 0;
  padding-left: 6px;
  line-height: 1.75;
}

.article-content :deep(li > ul),
.article-content :deep(li > ol) {
  margin: 6px 0;
}

.article-content :deep(ul > li::marker) {
  color: var(--ui-border-accented);
}

/* 链接：docs 的底部描边悬浮，不用常驻下划线 */
.article-content :deep(a) {
  border-bottom: 1px solid transparent;
  color: var(--primary-color);
  font-weight: 500;
  text-decoration: none;
  transition: border-color 0.15s ease, color 0.15s ease;
}

.article-content :deep(a:hover) {
  border-bottom-color: var(--primary-color);
  color: var(--primary-color);
}

.article-content :deep(img) {
  display: block;
  max-width: 100%;
  height: auto;
  max-height: 520px;
  margin: 20px auto;
  border-radius: calc(var(--ui-radius) * 1.5);
  object-fit: contain;
}

.article-content :deep(hr) {
  margin: 48px 0;
  border: 0;
  border-top: 1px solid var(--ui-border);
}

/* 表格：圆角外框 + 细分割线 */
.article-content :deep(table) {
  width: 100%;
  margin: 20px 0;
  border: 1px solid var(--ui-border-muted);
  border-collapse: separate;
  border-spacing: 0;
  border-radius: calc(var(--ui-radius) * 1.5);
  font-size: 0.875rem;
  overflow: hidden;
}

.article-content :deep(th),
.article-content :deep(td) {
  padding: 12px 16px;
  border-right: 1px solid var(--ui-border-muted);
  border-bottom: 1px solid var(--ui-border-muted);
  text-align: left;
  vertical-align: top;
}

.article-content :deep(th:last-child),
.article-content :deep(td:last-child) {
  border-right: 0;
}

.article-content :deep(tbody tr:last-child td) {
  border-bottom: 0;
}

.article-content :deep(thead th) {
  background: var(--ui-bg-muted);
  color: var(--ui-text-highlighted);
  font-weight: 600;
}

/* 深色模式下使用 GitHub Dark 的代码配色 */
.dark .article-content :deep(.hljs) {
  color: #c9d1d9;
}

.dark .article-content :deep(.hljs-doctag),
.dark .article-content :deep(.hljs-keyword),
.dark .article-content :deep(.hljs-meta .hljs-keyword),
.dark .article-content :deep(.hljs-template-tag),
.dark .article-content :deep(.hljs-template-variable),
.dark .article-content :deep(.hljs-type),
.dark .article-content :deep(.hljs-variable.language_) {
  color: #ff7b72;
}

.dark .article-content :deep(.hljs-title),
.dark .article-content :deep(.hljs-title.class_),
.dark .article-content :deep(.hljs-title.class_.inherited__),
.dark .article-content :deep(.hljs-title.function_) {
  color: #d2a8ff;
}

.dark .article-content :deep(.hljs-attr),
.dark .article-content :deep(.hljs-attribute),
.dark .article-content :deep(.hljs-literal),
.dark .article-content :deep(.hljs-meta),
.dark .article-content :deep(.hljs-number),
.dark .article-content :deep(.hljs-operator),
.dark .article-content :deep(.hljs-variable),
.dark .article-content :deep(.hljs-selector-attr),
.dark .article-content :deep(.hljs-selector-class),
.dark .article-content :deep(.hljs-selector-id) {
  color: #79c0ff;
}

.dark .article-content :deep(.hljs-regexp),
.dark .article-content :deep(.hljs-string),
.dark .article-content :deep(.hljs-meta .hljs-string) {
  color: #a5d6ff;
}

.dark .article-content :deep(.hljs-built_in),
.dark .article-content :deep(.hljs-symbol) {
  color: #ffa657;
}

.dark .article-content :deep(.hljs-comment),
.dark .article-content :deep(.hljs-code),
.dark .article-content :deep(.hljs-formula) {
  color: #8b949e;
}

.dark .article-content :deep(.hljs-name),
.dark .article-content :deep(.hljs-quote),
.dark .article-content :deep(.hljs-selector-tag),
.dark .article-content :deep(.hljs-selector-pseudo) {
  color: #7ee787;
}

.dark .article-content :deep(.hljs-subst) {
  color: #c9d1d9;
}

.dark .article-content :deep(.hljs-section) {
  color: #1f6feb;
  font-weight: bold;
}

.dark .article-content :deep(.hljs-bullet) {
  color: #f2cc60;
}

.dark .article-content :deep(.hljs-emphasis) {
  color: #c9d1d9;
  font-style: italic;
}

.dark .article-content :deep(.hljs-strong) {
  color: #c9d1d9;
  font-weight: bold;
}

.dark .article-content :deep(.hljs-addition) {
  color: #aff5b4;
  background-color: #033a16;
}

.dark .article-content :deep(.hljs-deletion) {
  color: #ffdcd7;
  background-color: #67060c;
}

/* 上/下一篇：卡片式边框 */
.article-nav {
  display: grid;
  grid-template-columns: 1fr;
  align-items: stretch;
  gap: 16px;
  margin-top: 48px;
  padding-top: 32px;
  border-top: 1px solid var(--border-color);
}

@media (min-width: 640px) {
  .article-nav {
    grid-template-columns: 1fr 1fr;
  }
}

.article-nav-link {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  padding: 16px;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  background: var(--bg-secondary);
  text-decoration: none;
  -webkit-tap-highlight-color: transparent;
  transition: border-color 0.2s ease;
}

.article-nav-label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.75rem;
  color: var(--text-tertiary);
}

.article-nav-title {
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.5;
  color: var(--text-primary);
}

.article-nav-link.next {
  align-items: flex-end;
  text-align: right;
}

.article-nav-empty {
  display: none;
}

@media (min-width: 640px) {
  .article-nav-empty {
    display: block;
  }
}

@media (hover: hover) and (pointer: fine) {
  .article-nav-link:hover {
    border-color: rgba(15, 23, 42, 0.2);
  }

  .dark .article-nav-link:hover {
    border-color: rgba(245, 245, 245, 0.2);
  }

  .article-nav-link:hover .article-nav-title {
    text-decoration: underline;
    text-underline-offset: 4px;
  }
}

/* ============ 右侧目录 ============ */
.doc-toc {
  display: none;
}

.doc-toc-inner {
  padding: 24px 24px 32px 32px;
  overflow-y: auto;
  height: 100%;
  scrollbar-width: thin;
}

.doc-toc-title {
  margin: 0 0 8px;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-primary);
}

.doc-toc-nav {
  position: relative;
}

/* 当前节点指示条：SVG 路径 + dash 偏移，沿轨道（含弧线）连续滑动 */
.doc-toc-rail-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  color: var(--text-primary);
  pointer-events: none;
}

.doc-toc-rail-active {
  opacity: 0;
}

.doc-toc-rail-active[data-ready='true'] {
  transition: stroke-dashoffset 0.3s cubic-bezier(0.32, 0.72, 0, 1),
    stroke-dasharray 0.3s cubic-bezier(0.32, 0.72, 0, 1), opacity 0.2s ease;
}

.doc-toc-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.doc-toc :deep(.doc-toc-link) {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  padding: 6px 0 6px 20px;
  border-left: 2px solid rgba(148, 163, 184, 0.7);
  font-size: 0.8125rem;
  line-height: 1.25rem;
  color: var(--text-tertiary);
  overflow-wrap: anywhere;
  transition: color 0.15s ease, border-color 0.15s ease;
}

.doc-toc-text {
  grid-area: 1 / 1;
}

.doc-toc-text-bold {
  visibility: hidden;
  font-weight: 500;
}

.dark .doc-toc :deep(.doc-toc-link) {
  border-left-color: rgba(148, 163, 184, 0.4);
}

.doc-toc :deep(.doc-toc-link.is-sub) {
  margin-left: 16px;
}

.doc-toc-elbow {
  display: block;
  width: 16px;
  height: 8px;
  margin-left: 1px;
  color: rgba(148, 163, 184, 0.7);
  overflow: visible;
}

.dark .doc-toc-elbow {
  color: rgba(148, 163, 184, 0.4);
}

.doc-toc :deep(.doc-toc-link.is-active) {
  color: var(--text-primary);
  font-weight: 500;
}

@media (hover: hover) and (pointer: fine) {
  .doc-toc :deep(.doc-toc-link):hover {
    color: var(--text-primary);
    border-left-color: rgba(15, 23, 42, 0.45);
  }

  .dark .doc-toc :deep(.doc-toc-link):hover {
    border-left-color: rgba(245, 245, 245, 0.5);
  }
}

@media (prefers-reduced-motion: reduce) {
  .doc-toc-rail-active[data-ready='true'] {
    transition: none;
  }
}

/* ============ 响应式 ============ */
@media (min-width: 768px) {
  .article-doc-page {
    grid-template-columns: 240px minmax(0, 1fr);
  }

  .doc-sidebar {
    display: block;
    position: sticky;
    top: 64px;
    height: calc(100vh - 64px);
    border-right: 1px solid var(--border-color);
  }
}

@media (min-width: 1024px) {
  .article-doc-page {
    grid-template-columns: 300px minmax(0, 1fr);
  }
}

@media (min-width: 1280px) {
  .article-doc-page {
    grid-template-columns: 300px minmax(0, 1fr) 288px;
  }

  .doc-toc {
    display: block;
    position: sticky;
    top: 64px;
    height: calc(100vh - 64px);
  }

  .doc-mobile-toc {
    display: none;
  }
}

@media (max-width: 767px) {
  .doc-breadcrumb :deep(ol) {
    flex-wrap: nowrap;
  }

  .doc-breadcrumb :deep(li:not(:last-child)) {
    flex-shrink: 0;
    max-width: 30%;
  }

  .doc-main-inner {
    padding: 20px 20px 56px;
  }

  .doc-title {
    font-size: 1.625rem;
  }

  .doc-summary {
    overflow-wrap: anywhere;
    font-size: 0.9375rem;
  }
}

/* ============ 加载 / 未找到 ============ */
.not-found {
  text-align: center;
  padding: 120px 20px;
  color: var(--text-tertiary);
}

.loading-spinner {
  width: 40px;
  height: 40px;
  margin: 0 auto 16px;
  border: 3px solid var(--border-color);
  border-top-color: var(--primary-color);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
