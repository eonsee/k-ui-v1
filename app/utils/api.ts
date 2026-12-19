export interface ResponseDTO<T = unknown> {
  code: number
  level: string | null
  ok: boolean
  msg: string
  data: T
  dataType: number
}

export interface PageResult<T = unknown> {
  pageNum: number
  pageSize: number
  total: number
  pages: number
  list: T[]
  emptyFlag: boolean
}

export interface PageParam {
  pageNum: number
  pageSize: number
  searchCount?: boolean
}

export interface ArticleVO {
  id: number
  title: string
  summary: string
  content: string
  cover: string
  categoryId: number
  author: string
  readTime: number
  views: number
  likeCount: number
  commenbCount: number
  isTop: number
  isRecommend: number
  status: number
  sort: number
  createTime: string
  userId: number
}

export interface HeatMapVO {
  date: string
  count: number
}

export interface WorkVO {
  id: number
  title: string
  description: string
  cover: string
  images: string
  categoryId: number
  link: string
  github: string
  views: number
  likeCount: number
  isRecommend: number
  status: number
  sort: number
  createTime: string
  userId: number
}

export interface ProfileVO {
  id: number
  name: string
  avatar: string
  bio: string
  title: string
  location: string
  email: string
  phone: string
  wechat: string
  qq: string
  github: string
  twitter: string
  linkedin: string
  weibo: string
  gitee: string
  juejin: string
  xiaohongshu: string
  douyin: string
  website: string
  resumeUrl: string
  createTime: string
}

export interface SkillVO {
  id: number
  name: string
  level: number
  category: string
  icon: string
  url: string
  sort: number
  status: number
  createTime: string
}

export interface GrowthTimelineVO {
  id: number
  year: number
  label: string
  description: string
  achievement: string
  color: string
  iconType: string
  isCurrent: number
  sort: number
  status: number
  createTime: string
}

export interface CategoryVO {
  id: number
  name: string
  code: string
  type: number
  parenbId: number
  sort: number
  status: number
  createTime: string
}

async function request<T>(path: string, options: Record<string, unknown> = {}): Promise<T> {
  const config = useRuntimeConfig()
  const headers: Record<string, string> = {}

  if (import.meta.client) {
    const token = localStorage.getItem('sa-token')
    if (token) headers.satoken = token
  }

  const res = await $fetch<ResponseDTO<T>>(path, {
    baseURL: import.meta.server ? config.apiBase : config.public.apiBase,
    timeout: import.meta.server ? 5000 : 15000,
    retry: 0,
    headers,
    ...options,
  })

  if (res.code === 0 && res.ok) return res.data
  console.error(`[API Error] ${res.msg}`)
  throw createError({ statusCode: res.code === 404 ? 404 : 502, message: res.msg || '请求失败' })
}

export function resolveUrl(url: string | undefined | null): string {
  if (!url) return ''
  if (url.startsWith('http://api.mayekun.com') || url.startsWith('https://api.mayekun.com')) {
    try {
      return new URL(url).pathname
    } catch {
      return url
    }
  }
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('//')) return url
  return url.startsWith('/') ? url : '/' + url
}

export const articleApi = {
  queryPage: (params: PageParam) =>
    request<PageResult<ArticleVO>>('/api/web/bArticle/queryPage', {
      method: 'POST',
      body: params,
    }),
  getDetail: (id: number) => request<ArticleVO>(`/api/web/bArticle/get/${id}`),
  getHeatMap: () => request<HeatMapVO[]>('/api/web/bArticle/heatMap'),
}

export const categoryApi = {
  getDetail: (id: number) => request<CategoryVO>(`/api/web/bCategory/detail/${id}`),
  queryPage: (params: PageParam & { type?: number }) =>
    request<PageResult<CategoryVO>>('/api/web/bCategory/queryPage', {
      method: 'POST',
      body: params,
    }),
}

export const workApi = {
  getDetail: (id: number) => request<WorkVO>(`/api/web/bWork/detail/${id}`),
  queryPage: (params: PageParam) =>
    request<PageResult<WorkVO>>('/api/web/bWork/queryPage', {
      method: 'POST',
      body: params,
    }),
}

export const profileApi = {
  getDetail: (id = 1) => request<ProfileVO>(`/api/web/bProfile/detail/${id}`),
}

export const skillApi = {
  getDetail: (id: number) => request<SkillVO>(`/api/web/bSkill/detail/${id}`),
  queryPage: (params: PageParam) =>
    request<PageResult<SkillVO>>('/api/web/bSkill/queryPage', {
      method: 'POST',
      body: params,
    }),
}

export const growthApi = {
  getDetail: (id: number) => request<GrowthTimelineVO>(`/api/web/bGrowthTimeline/detail/${id}`),
  queryPage: (params: PageParam) =>
    request<PageResult<GrowthTimelineVO>>('/api/web/bGrowthTimeline/queryPage', {
      method: 'POST',
      body: params,
    }),
}
