import { readIndex } from '#shared/pagination'
import { profile } from '~/data/mock'
import type { Article, Work, Profile, Category } from '~/types'
import {
  articleApi,
  categoryApi,
  growthApi,
  profileApi,
  resolveUrl,
  skillApi,
  workApi,
  type ArticleVO,
  type GrowthTimelineVO,
  type HeatMapVO,
  type ProfileVO,
  type SkillVO,
  type WorkVO,
  type CategoryVO,
} from '~/utils/api'

// 二十四节气配置
export const SOLAR_TERMS = [
  { key: 'lichun', name: '立春', month: 2, day: 4, color: '#86efac', desc: '东风解冻，蛰虫始振' },
  { key: 'yushui', name: '雨水', month: 2, day: 19, color: '#6ee7b7', desc: '草木萌动，鸿雁来' },
  { key: 'jingzhe', name: '惊蛰', month: 3, day: 6, color: '#5eead4', desc: '春雷响，万物长' },
  { key: 'chunfen', name: '春分', month: 3, day: 21, color: '#2dd4bf', desc: '昼夜均，燕归来' },
  { key: 'qingming', name: '清明', month: 4, day: 5, color: '#34d399', desc: '桐始华，虹始见' },
  { key: 'guyu', name: '谷雨', month: 4, day: 20, color: '#22c55e', desc: '雨生百谷，萍始生' },
  { key: 'lixia', name: '立夏', month: 5, day: 6, color: '#67e8f9', desc: '蝼蝈鸣，蚯蚓出' },
  { key: 'xiaoman', name: '小满', month: 5, day: 21, color: '#22d3ee', desc: '麦穗初齐，苦菜秀' },
  { key: 'mangzhong', name: '芒种', month: 6, day: 6, color: '#06b6d4', desc: '螳螂生，鵙始鸣' },
  { key: 'xiazhi', name: '夏至', month: 6, day: 21, color: '#0891b2', desc: '日最长，蝉始鸣' },
  { key: 'xiaoshu', name: '小暑', month: 7, day: 7, color: '#fcd34d', desc: '温风至，蟋蟀居壁' },
  { key: 'dashu', name: '大暑', month: 7, day: 23, color: '#f59e0b', desc: '大雨时行，腐草为萤' },
  { key: 'liqiu', name: '立秋', month: 8, day: 7, color: '#fdba74', desc: '凉风至，白露降' },
  { key: 'chushu', name: '处暑', month: 8, day: 23, color: '#fb923c', desc: '暑气渐消，鹰乃祭鸟' },
  { key: 'bailu', name: '白露', month: 9, day: 8, color: '#f97316', desc: '露凝而白，鸿雁来宾' },
  { key: 'qiufen', name: '秋分', month: 9, day: 23, color: '#ea580c', desc: '雷始收声，水始涸' },
  { key: 'hanlu', name: '寒露', month: 10, day: 8, color: '#c2410c', desc: '鸿雁来宾，菊有黄华' },
  { key: 'shuangjiang', name: '霜降', month: 10, day: 23, color: '#9a3412', desc: '霜始降，蛰虫咸俯' },
  { key: 'lidong', name: '立冬', month: 11, day: 7, color: '#a5b4fc', desc: '水始冰，地始冻' },
  { key: 'xiaoxue', name: '小雪', month: 11, day: 22, color: '#818cf8', desc: '虹藏不见，天气上升' },
  { key: 'daxue', name: '大雪', month: 12, day: 7, color: '#6366f1', desc: '鹖鴠不鸣，虎始交' },
  { key: 'dongzhi', name: '冬至', month: 12, day: 22, color: '#4f46e5', desc: '日最短，蚯蚓结' },
  { key: 'xiaohan', name: '小寒', month: 1, day: 6, color: '#93c5fd', desc: '雁北乡，鹊始巢' },
  { key: 'dahan', name: '大寒', month: 1, day: 20, color: '#3b82f6', desc: '坚冰深厚，寒至极' },
] as const

export type SolarTermKey = (typeof SOLAR_TERMS)[number]['key']
export type HeatmapMode = 'season' | 'solar'

function getDefaultSolarTerm(): SolarTermKey {
  const now = new Date()
  const month = now.getMonth() + 1
  const day = now.getDate()
  let current: SolarTermKey = 'dongzhi'
  for (const st of SOLAR_TERMS) {
    if (month > st.month || (month === st.month && day >= st.day)) {
      current = st.key
    }
  }
  return current
}

function voToArticle(vo: ArticleVO, categoryMap: Map<number, string>): Article {
  return {
    id: String(vo.id),
    title: vo.title || '',
    summary: vo.summary || '',
    content: vo.content || '',
    cover: resolveUrl(vo.cover),
    category: categoryMap.get(vo.categoryId) || '',
    tags: [],
    author: vo.author || '',
    createdAt: vo.createTime || '',
    updatedAt: vo.createTime || '',
    readTime: vo.readTime || 0,
    views: vo.views || 0,
    isTop: vo.isTop ?? 0,
    isRecommend: vo.isRecommend ?? 0,
  }
}

const UNREACHABLE_IMAGE_HOST =
  /^https?:\/\/(?:localhost|127\.0\.0\.1|10\.\d+\.\d+\.\d+|172\.(?:1[6-9]|2\d|3[01])\.\d+\.\d+|192\.168\.\d+\.\d+)(?::\d+)?\//i

function resolveImageUrl(url: string | undefined | null, fallback = ''): string {
  if (!url) return fallback
  if (UNREACHABLE_IMAGE_HOST.test(url)) return fallback
  return resolveUrl(url)
}

function voToProfile(
  vo: ProfileVO,
  currentSkills: Profile['skills'],
  fallbackAvatar: string,
): Profile {
  return {
    name: vo.name || '',
    avatar: resolveImageUrl(vo.avatar, fallbackAvatar),
    bio: vo.bio || '',
    title: vo.title || '',
    location: vo.location || '',
    email: vo.email || '',
    social: {
      github: vo.github || undefined,
      twitter: vo.twitter || undefined,
      linkedin: vo.linkedin || undefined,
      weibo: vo.weibo || undefined,
      gitee: vo.gitee || undefined,
      juejin: vo.juejin || undefined,
      xiaohongshu: vo.xiaohongshu || undefined,
      douyin: vo.douyin || undefined,
    },
    skills: currentSkills,
  }
}

function voToSkill(vo: SkillVO): Profile['skills'][0] {
  return {
    name: vo.name || '',
    icon: vo.icon || '',
    url: vo.url || undefined,
  }
}

function voToCategory(vo: CategoryVO): Category {
  return {
    id: String(vo.id),
    name: vo.name || '',
    count: 0,
  }
}

function voToWork(vo: WorkVO, categoryMap: Map<number, string>): Work {
  let images: string[] = []
  if (vo.images) {
    try {
      images = JSON.parse(vo.images).map((url: string) => resolveUrl(url))
    } catch {
      images = []
    }
  }
  return {
    id: String(vo.id),
    title: vo.title || '',
    description: vo.description || '',
    cover: resolveUrl(vo.cover),
    images,
    category: categoryMap.get(vo.categoryId) || '',
    tags: [],
    link: vo.link || '',
    github: vo.github || undefined,
    createdAt: vo.createTime || '',
  }
}

const CACHE_PREFIX = 'k-ui:blog:v3:'
const CACHE_TTL = 5 * 60 * 1000

interface CacheEntry<T> {
  data: T
  at: number
}

// 客户端缓存：内存用于同一次会话内路由切换，localStorage 用于刷新后立即展示
const memoryCache = new Map<string, CacheEntry<unknown>>()
const inFlightRequests = new Map<string, Promise<unknown>>()

function readStoredCache<T>(key: string): CacheEntry<T> | null {
  if (!import.meta.client) return null
  try {
    const raw = window.localStorage.getItem(CACHE_PREFIX + key)
    if (!raw) return null
    const entry = JSON.parse(raw) as CacheEntry<T>
    if (!entry || typeof entry.at !== 'number' || !('data' in entry)) return null
    return entry
  } catch {
    return null
  }
}

function writeStoredCache<T>(key: string, data: T) {
  if (!import.meta.client) return
  try {
    window.localStorage.setItem(CACHE_PREFIX + key, JSON.stringify({ data, at: Date.now() }))
  } catch {
    // localStorage 不可用或空间不足时退回纯内存缓存
  }
}

function getCacheEntry<T>(key: string): CacheEntry<T> | null {
  if (!import.meta.client) return null
  const memory = memoryCache.get(key) as CacheEntry<T> | undefined
  if (memory) return memory
  const stored = readStoredCache<T>(key)
  if (stored) memoryCache.set(key, stored)
  return stored
}

function setCacheEntry<T>(key: string, data: T) {
  if (!import.meta.client) return
  memoryCache.set(key, { data, at: Date.now() })
  writeStoredCache(key, data)
}

function isCacheFresh(entry: CacheEntry<unknown>) {
  return Date.now() - entry.at < CACHE_TTL
}

function dedupeRequest<T>(key: string, task: () => Promise<T>): Promise<T> {
  if (!import.meta.client) return task()
  const existing = inFlightRequests.get(key) as Promise<T> | undefined
  if (existing) return existing
  const request = task().finally(() => {
    inFlightRequests.delete(key)
  })
  inFlightRequests.set(key, request)
  return request
}

export function useBlogStore() {
  // 翻页时已经跨过 await，需要回到当前 SSR 请求的 Nuxt 上下文。
  const nuxt = useNuxtApp()
  const allArticles = useState<Article[]>('blog:all-articles', () => [])
  const allWorks = useState<Work[]>('blog:all-works', () => [])
  const profileData = useState<Profile>('blog:profile', () => profile)
  const rawArticleCategories = useState<Category[]>('blog:raw-article-categories', () => [])
  const rawWorkCategories = useState<Category[]>('blog:raw-work-categories', () => [])
  const currentArticleCategory = useState<string>('blog:article-category', () => '全部')
  const currentWorkCategory = useState<string>('blog:work-category', () => '全部')
  const searchQuery = useState<string>('blog:search-query', () => '')
  const heatmapMode = useState<HeatmapMode>('blog:heatmap-mode', () => 'season')
  const currentSolarTerm = useState<SolarTermKey>('blog:solar-term', getDefaultSolarTerm)
  const currentSeason = useState<'spring' | 'summer' | 'autumn' | 'winter'>(
    'blog:season',
    () => 'summer',
  )
  const articleError = useState('blog:article-error', () => false)
  const workError = useState('blog:work-error', () => false)
  const articleLoading = useState<boolean>('blog:article-loading', () => false)
  const articlesLoaded = useState<boolean>('blog:articles-loaded', () => false)
  const workLoading = useState<boolean>('blog:work-loading', () => false)
  const heatMapData = useState<HeatMapVO[]>('blog:heatmap-data', () => [])
  const heatMapLoading = useState<boolean>('blog:heatmap-loading', () => false)
  const growthTimelineData = useState<GrowthTimelineVO[]>('blog:growth', () => [])

  const buildCategoryMap = (cats: Category[]): Map<number, string> => {
    const map = new Map<number, string>()
    for (const cat of cats) {
      if (cat.id !== '0') map.set(Number(cat.id), cat.name)
    }
    return map
  }

  const fetchArticles = async () => {
    articleError.value = false
    const key = 'articles:index'
    const cached = getCacheEntry<Article[]>(key)
    if (cached) {
      allArticles.value = cached.data
      articlesLoaded.value = true
      if (isCacheFresh(cached)) return
    } else {
      articleLoading.value = true
    }

    const request = dedupeRequest(key, async () => {
      const [, result] = await Promise.all([
        fetchCategories(1),
        readIndex(params => nuxt.runWithContext(() => articleApi.queryPage(params))),
      ])
      const categoryMap = buildCategoryMap(rawArticleCategories.value)
      const list = result.map(vo => {
        const item = voToArticle(vo, categoryMap)
        item.readTime ||= Math.max(1, Math.ceil((item.content || item.summary).replace(/\s+/g, '').length / 400))
        return item
      })
      allArticles.value = list
      articlesLoaded.value = true
      setCacheEntry(key, list)
    }).catch(e => {
      articleError.value = true
      console.warn('[Blog] 文章列表接口请求失败', e)
    })

    if (cached) {
      // 已有缓存：后台静默刷新，不阻塞页面
      void request
      return
    }
    try {
      await request
    } finally {
      articleLoading.value = false
    }
  }

  const fetchArticleDetail = async (id: string): Promise<Article | null> => {
    const key = `article:${id}`
    const cached = getCacheEntry<Article>(key)
    if (cached && isCacheFresh(cached)) return cached.data

    const request = dedupeRequest(key, async () => {
      const [, vo] = await Promise.all([
        fetchCategories(1),
        articleApi.getDetail(Number(id)),
      ])
      if (!vo) return null
      const categoryMap = buildCategoryMap(rawArticleCategories.value)
      const article = voToArticle(vo, categoryMap)
      setCacheEntry(key, article)
      return article
    })

    try {
      return await request
    } catch (e) {
      console.warn('[Blog] 文章详情接口请求失败，尝试使用文章列表正文', e)
      const statusCode = (e as { statusCode?: number }).statusCode
      if (statusCode === 404) throw e
      if (cached) return cached.data
      if (!articlesLoaded.value) await fetchArticles()
      const fallback = allArticles.value.find(article => article.id === id)
      if (fallback) return fallback
      if (articlesLoaded.value && !articleError.value) return null
      throw e
    }
  }

  const fetchHeatMapData = async () => {
    const key = 'heatmap'
    const cached = getCacheEntry<HeatMapVO[]>(key)
    if (cached) {
      heatMapData.value = cached.data
      if (isCacheFresh(cached)) return
    } else {
      heatMapLoading.value = true
    }

    const request = dedupeRequest(key, async () => {
      const result = await articleApi.getHeatMap()
      if (Array.isArray(result)) {
        heatMapData.value = result
        setCacheEntry(key, result)
      }
    }).catch(e => {
      console.warn('[Blog] 热力图接口请求失败', e)
    })

    if (cached) {
      void request
      return
    }
    try {
      await request
    } finally {
      heatMapLoading.value = false
    }
  }

  const fetchProfile = async (id = 1) => {
    const key = `profile:${id}`
    const cached = getCacheEntry<Profile>(key)
    if (cached) {
      profileData.value = {
        ...cached.data,
        skills: profileData.value.skills,
      }
      if (isCacheFresh(cached)) return
    }

    const request = dedupeRequest(key, async () => {
      const vo = await profileApi.getDetail(id)
      if (!vo) return
      profileData.value = voToProfile(vo, profileData.value.skills, profileData.value.avatar)
      setCacheEntry(key, profileData.value)
    }).catch(e => {
      console.warn('[Blog] 个人信息接口请求失败，使用本地数据', e)
    })

    if (cached) {
      void request
      return
    }
    await request
  }

  const fetchSkills = async (pageNum = 1, pageSize = 100) => {
    const key = `skills:${pageNum}:${pageSize}`
    const cached = getCacheEntry<Profile['skills']>(key)
    if (cached) {
      profileData.value = { ...profileData.value, skills: cached.data }
      if (isCacheFresh(cached)) return
    }

    const request = dedupeRequest(key, async () => {
      const result = await skillApi.queryPage({ pageNum, pageSize, searchCount: false })
      if (!Array.isArray(result?.list)) throw new Error('列表响应异常')
      const skills = result.list.map(voToSkill)
      profileData.value = { ...profileData.value, skills }
      setCacheEntry(key, skills)
    }).catch(e => {
      console.warn('[Blog] 技能接口请求失败，使用本地数据', e)
    })

    if (cached) {
      void request
      return
    }
    await request
  }

  const fetchGrowthTimeline = async (pageNum = 1, pageSize = 100) => {
    const key = `growth:${pageNum}:${pageSize}`
    const cached = getCacheEntry<GrowthTimelineVO[]>(key)
    if (cached) {
      growthTimelineData.value = cached.data
      if (isCacheFresh(cached)) return
    }

    const request = dedupeRequest(key, async () => {
      const result = await growthApi.queryPage({ pageNum, pageSize, searchCount: false })
      if (!Array.isArray(result?.list)) throw new Error('列表响应异常')
      growthTimelineData.value = result.list
      setCacheEntry(key, result.list)
    }).catch(e => {
      console.warn('[Blog] 成长轨迹接口请求失败', e)
    })

    if (cached) {
      void request
      return
    }
    await request
  }

  const fetchCategories = async (type?: number) => {
    const key = `categories:${type ?? 'all'}`
    const cached = getCacheEntry<Category[]>(key)
    if (cached) {
      if (type === 2) rawWorkCategories.value = cached.data
      else rawArticleCategories.value = cached.data
      if (isCacheFresh(cached)) return
    }

    const request = dedupeRequest(key, async () => {
      const result = await categoryApi.queryPage({
        pageNum: 1,
        pageSize: 100,
        searchCount: false,
        type,
      })
      if (!Array.isArray(result?.list)) throw new Error('列表响应异常')
      const list = result.list.map(voToCategory)
      if (type === 2) rawWorkCategories.value = list
      else rawArticleCategories.value = list
      setCacheEntry(key, list)
    }).catch(e => {
      console.warn('[Blog] 分类接口请求失败，使用本地数据', e)
    })

    if (cached) {
      void request
      return
    }
    await request
  }

  const fetchWorks = async () => {
    workError.value = false
    const key = 'works:index'
    const cached = getCacheEntry<Work[]>(key)
    if (cached) {
      allWorks.value = cached.data
      workLoading.value = false
      if (isCacheFresh(cached)) return
    } else {
      workLoading.value = true
    }

    const request = dedupeRequest(key, async () => {
      const [, result] = await Promise.all([
        fetchCategories(2),
        readIndex(params => nuxt.runWithContext(() => workApi.queryPage(params))),
      ])
      const categoryMap = buildCategoryMap(rawWorkCategories.value)
      const list = result.map(vo => voToWork(vo, categoryMap))
      allWorks.value = list
      setCacheEntry(key, list)
    }).catch(e => {
      workError.value = true
      console.warn('[Blog] 作品接口请求失败，保持为空并结束骨架屏', e)
    })

    if (cached) {
      void request
      return
    }
    try {
      await request
    } finally {
      workLoading.value = false
    }
  }

  const articleCategories = computed<Category[]>(() => {
    const counted = rawArticleCategories.value
      .map(cat => ({
        ...cat,
        count: allArticles.value.filter(a => a.category === cat.name).length,
      }))
      .filter(cat => cat.count > 0)
    return [{ id: '0', name: '全部', count: allArticles.value.length }, ...counted]
  })

  const workCategories = computed<Category[]>(() => {
    const counted = rawWorkCategories.value
      .map(cat => ({
        ...cat,
        count: allWorks.value.filter(w => w.category === cat.name).length,
      }))
      .filter(cat => cat.count > 0)
    return [{ id: '0', name: '全部', count: allWorks.value.length }, ...counted]
  })

  const filteredArticles = computed(() => {
    let result = allArticles.value
    if (currentArticleCategory.value !== '全部') {
      result = result.filter(article => article.category === currentArticleCategory.value)
    }
    if (searchQuery.value) {
      const query = searchQuery.value.toLowerCase()
      result = result.filter(
        article =>
          article.title.toLowerCase().includes(query) ||
          article.summary.toLowerCase().includes(query) ||
          article.tags.some(tag => tag.toLowerCase().includes(query)),
      )
    }
    return result
  })

  const featuredArticles = computed(() => allArticles.value.slice(0, 3))

  const filteredWorks = computed(() => {
    if (currentWorkCategory.value === '全部') return allWorks.value
    return allWorks.value.filter(work => work.category === currentWorkCategory.value)
  })

  const getArticleById = (id: string): Article | undefined =>
    allArticles.value.find(article => article.id === id)

  const getWorkById = (id: string): Work | undefined =>
    allWorks.value.find(work => work.id === id)

  const getRelatedArticles = (currentId: string, limit = 3): Article[] => {
    const currentArticle = getArticleById(currentId)
    if (!currentArticle) return []
    return allArticles.value
      .filter(article => article.id !== currentId)
      .filter(
        article =>
          article.category === currentArticle.category ||
          article.tags.some(tag => currentArticle.tags.includes(tag)),
      )
      .slice(0, limit)
  }

  const getPrevNextArticles = (
    currentId: string,
  ): { prev: Article | null; next: Article | null } => {
    const currentIndex = allArticles.value.findIndex(article => article.id === currentId)
    if (currentIndex === -1) return { prev: null, next: null }
    return {
      prev: currentIndex > 0 ? allArticles.value[currentIndex - 1] : null,
      next:
        currentIndex < allArticles.value.length - 1
          ? allArticles.value[currentIndex + 1]
          : null,
    }
  }

  const setCategory = (category: string) => {
    currentArticleCategory.value = category
  }

  const setWorkCategory = (category: string) => {
    currentWorkCategory.value = category
  }

  const setSearchQuery = (query: string) => {
    searchQuery.value = query
  }

  return reactive({
    allArticles,
    allWorks,
    profileData,
    articleCategories,
    workCategories,
    currentArticleCategory,
    currentWorkCategory,
    searchQuery,
    currentSeason,
    heatmapMode,
    currentSolarTerm,
    articleError,
    workError,
    articleLoading,
    articlesLoaded,
    workLoading,
    heatMapData,
    heatMapLoading,
    growthTimelineData,
    filteredArticles,
    featuredArticles,
    filteredWorks,
    fetchArticles,
    fetchArticleDetail,
    fetchHeatMapData,
    fetchProfile,
    fetchSkills,
    fetchGrowthTimeline,
    fetchCategories,
    fetchWorks,
    getArticleById,
    getWorkById,
    getRelatedArticles,
    getPrevNextArticles,
    setCategory,
    setWorkCategory,
    setSearchQuery,
  })
}
