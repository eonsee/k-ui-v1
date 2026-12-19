<template>
  <div class="home-page vt-content">
    <div class="home-shell">
      <div class="home-grid">
        <!-- 左侧：个人资料 -->
        <aside class="profile-col">
          <div class="avatar-wrap">
            <div
              class="avatar-hit"
              @pointerenter="startAvatarEmojis"
              @pointerleave="stopAvatarEmojis"
              @click="onAvatarClick"
            >
              <img
                :src="profile.avatar || '/my.jpg'"
                alt="oaken - 全栈开发工程师"
                class="avatar"
                @error="onAvatarError"
              />
              <div class="avatar-ring"></div>
            </div>
            <!-- 悬停头像时连续冒出的微信 emoji -->
            <div class="avatar-emoji-layer" aria-hidden="true">
              <span
                v-for="item in avatarEmojis"
                :key="item.id"
                class="avatar-emoji"
                :data-id="item.id"
                :style="{
                  '--x': `${item.x}px`,
                  '--y': `${item.y}px`,
                }"
                @animationend="onAvatarEmojiAnimationEnd(item.id)"
              >{{ item.char }}</span>
            </div>
          </div>

          <h1 class="profile-name" aria-label="oaken">
            <span class="terminal-line">
              <span class="terminal-prompt" aria-hidden="true">&gt;</span>
              <span class="typing-wrap">
                <span class="typing-placeholder" aria-hidden="true">oaken</span>
                <span class="typing-live">
                  <span
                    v-for="(char, index) in typedChars"
                    :key="index"
                    class="typed-char"
                    aria-hidden="true"
                  >{{ char }}</span>
                  <span class="typing-caret" aria-hidden="true"></span>
                </span>
              </span>
              <span class="terminal-prompt terminal-prompt-balance" aria-hidden="true">&gt;</span>
            </span>
          </h1>

          <p class="profile-subtitle">{{ profile.title }}</p>

          <div class="profile-stats">
            <div v-for="stat in heroStats" :key="stat.label" class="profile-stat">
              <p class="profile-stat-value">{{ stat.value }}</p>
              <p class="profile-stat-label">{{ stat.label }}</p>
            </div>
          </div>

          <div class="profile-socials">
            <ULink raw
              href="https://github.com/eonsee"
              target="_blank"
              rel="noopener noreferrer"
              class="social-item"
              aria-label="GitHub"
              title="GitHub"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
              </svg>
            </ULink>
            <ULink raw
              href="https://x.com/oaken_ai"
              target="_blank"
              rel="noopener noreferrer"
              class="social-item"
              aria-label="X"
              title="X"
            >
              <svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
                <path d="m214.75 211.71l-62.6-98.38l61.77-67.95a8 8 0 0 0-11.84-10.76l-58.84 64.72l-40.49-63.63A8 8 0 0 0 96 32H48a8 8 0 0 0-6.75 12.3l62.6 98.37l-61.77 68a8 8 0 1 0 11.84 10.76l58.84-64.72l40.49 63.63A8 8 0 0 0 160 224h48a8 8 0 0 0 6.75-12.29M164.39 208L62.57 48h29l101.86 160Z" />
              </svg>
            </ULink>
            <ULink raw
              href="https://www.xiaohongshu.com/user/profile/61bb05e400000000100089b4"
              target="_blank"
              rel="noopener noreferrer"
              class="social-item"
              aria-label="小红书"
              title="小红书"
            >
              <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d="M6.33984 14.4578C6.44609 14.2266 6.53516 14.0266 6.63047 13.8297C6.84922 13.425 7.04453 13.0094 7.21953 12.5828C7.32266 12.1828 7.71328 11.9391 8.10078 12.0328C8.65703 12.0719 9.21641 12.0422 9.79766 12.0422V4.79531C9.40703 4.79531 9.02109 4.78125 8.63828 4.79531C8.37109 4.80937 8.27734 4.72187 8.28516 4.43594C8.30391 3.75 8.28516 3.06094 8.28516 2.34375H13.7133V4.00781C13.7133 4.79063 13.7133 4.79063 12.9539 4.79063H12.1914V12.0359H13.8383C14.5023 12.0359 14.5023 12.0359 14.5023 12.7328V14.1938C14.5023 14.3953 14.4523 14.4984 14.2336 14.4984C11.657 14.4938 9.08047 14.4906 6.50391 14.4922C6.44766 14.4859 6.39297 14.4734 6.33984 14.4578Z" />
                <path d="M7.36523 9.20919C7.02617 9.90919 6.72773 10.5342 6.41523 11.1483C6.35898 11.2201 6.27617 11.2608 6.18711 11.2623C5.43242 11.2623 4.67305 11.292 3.92148 11.2358C3.16836 11.1795 2.8668 10.6951 3.1668 9.95607C3.50898 9.10294 3.91992 8.27794 4.30117 7.44201C4.32461 7.38888 4.34336 7.33576 4.38867 7.21857C4.08398 7.21857 3.8168 7.22638 3.54961 7.21857C3.33242 7.22169 3.11523 7.20138 2.90273 7.15919C2.49648 7.11076 2.2043 6.73107 2.25117 6.30919C2.26055 6.22013 2.28555 6.13419 2.32461 6.05294C2.78242 4.95451 3.29492 3.87794 3.78867 2.79669C3.94961 2.44201 4.11836 2.09201 4.29961 1.74669C4.34648 1.65763 4.4543 1.54357 4.53711 1.54044C5.24336 1.52326 5.95117 1.53107 6.72148 1.53107C6.6543 1.70294 6.6168 1.82013 6.56523 1.92951C6.13242 2.83419 5.69961 3.73732 5.26367 4.63888C5.17617 4.82169 5.06992 5.01232 5.39805 5.15138C5.48555 4.68107 5.83867 4.76701 6.14805 4.76701H7.93242C7.85742 4.94513 7.80898 5.06857 7.7543 5.18732C7.2043 6.33888 6.64336 7.48107 6.10117 8.63107C5.87773 9.09982 5.95273 9.21388 6.47148 9.21857C6.73867 9.21076 7.00898 9.20919 7.36523 9.20919ZM6.39492 12.0436C5.97617 12.8826 5.60273 13.6373 5.21992 14.3873C5.17461 14.4514 5.10273 14.492 5.02617 14.4967C3.99961 14.4842 2.97148 14.4654 1.9418 14.4389C1.80117 14.417 1.66367 14.3811 1.5293 14.3295L2.1043 13.167C2.2918 12.7826 2.47461 12.3998 2.67617 12.0342C2.73086 11.9451 2.82148 11.8858 2.92305 11.8717C3.86523 11.9186 4.80742 11.9842 5.75117 12.042C5.94023 12.0514 6.11992 12.0436 6.39492 12.0436Z" />
              </svg>
            </ULink>
            <ULink raw
              href="https://www.mayekun.com"
              target="_blank"
              rel="noopener noreferrer"
              class="social-item"
              aria-label="个人网站"
              title="个人网站"
            >
              <svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
                <path d="M128 24a104 104 0 1 0 104 104A104.12 104.12 0 0 0 128 24m88 104a87.6 87.6 0 0 1-3.33 24h-38.51a157.4 157.4 0 0 0 0-48h38.51a87.6 87.6 0 0 1 3.33 24m-114 40h52a115.1 115.1 0 0 1-26 45a115.3 115.3 0 0 1-26-45m-3.9-16a140.8 140.8 0 0 1 0-48h59.88a140.8 140.8 0 0 1 0 48ZM40 128a87.6 87.6 0 0 1 3.33-24h38.51a157.4 157.4 0 0 0 0 48H43.33A87.6 87.6 0 0 1 40 128m114-40h-52a115.1 115.1 0 0 1 26-45a115.3 115.3 0 0 1 26 45m52.33 0h-35.62a135.3 135.3 0 0 0-22.3-45.6A88.29 88.29 0 0 1 206.37 88Zm-98.74-45.6A135.3 135.3 0 0 0 85.29 88H49.63a88.29 88.29 0 0 1 57.96-45.6M49.63 168h35.66a135.3 135.3 0 0 0 22.3 45.6A88.29 88.29 0 0 1 49.63 168m98.78 45.6a135.3 135.3 0 0 0 22.3-45.6h35.66a88.29 88.29 0 0 1-57.96 45.6" />
              </svg>
            </ULink>
            <ULink raw
              :href="`mailto:${profile.email || 'info@mayekun.com'}`"
              class="social-item"
              aria-label="邮箱"
              title="邮箱"
            >
              <svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
                <path d="M224 48H32a8 8 0 0 0-8 8v136a16 16 0 0 0 16 16h176a16 16 0 0 0 16-16V56a8 8 0 0 0-8-8m-20.57 16L128 133.15L52.57 64ZM216 192H40V74.19l82.59 75.71a8 8 0 0 0 10.82 0L216 74.19z" />
              </svg>
            </ULink>
          </div>

          <ULink raw
            href="https://beian.miit.gov.cn/"
            target="_blank"
            rel="noopener noreferrer"
            class="profile-icp"
          >
            <img src="/icp-logo.png" alt="" width="14" height="14" />
            桂ICP备2024029466号-3
          </ULink>
          <p class="profile-copyright">© {{ currentYear }} 马业坤</p>
        </aside>

        <!-- 右侧：最新文章 -->
        <section class="latest-col">
          <div class="latest-head">
            <h2 class="section-label">最新文章</h2>
            <NuxtLink to="/articles" class="latest-all">
              查看全部
              <ArrowRight :size="14" :stroke-width="1.8" aria-hidden="true" />
            </NuxtLink>
          </div>

          <div class="latest-scroll">
            <UEmpty v-if="!homepageArticles.length" :title="blogStore.articleError ? '文章加载失败' : '暂无文章'">
              <UButton v-if="blogStore.articleError" variant="soft" label="重新加载" @click="blogStore.fetchArticles()" />
            </UEmpty>
            <ul v-else class="latest-list">
              <li v-for="article in homepageArticles" :key="article.id">
                <ULink :to="`/article/${article.id}`" raw class="latest-item">
                  <time class="latest-date">{{ formatDate(article.createdAt) }}</time>
                  <div class="latest-body">
                    <h3 class="latest-title">{{ article.title }}</h3>
                    <p class="latest-summary">{{ article.summary }}</p>
                    <div v-if="article.category" class="latest-tags">
                      <span class="latest-tag">{{ article.category }}</span>
                    </div>
                  </div>
                </ULink>
              </li>
            </ul>
          </div>
        </section>
      </div>

      <!-- 作品：横向缓慢滚动的卡片带 -->
      <section v-if="worksLoading || worksWithCover.length" class="works-band" aria-label="作品">
        <h2 class="section-label">作品</h2>
        <div class="works-viewport">
          <div v-if="worksLoading && worksWithCover.length === 0" class="works-track is-static">
            <USkeleton v-for="n in 4" :key="n" class="work-skeleton" />
          </div>
          <div v-else class="works-track">
            <template v-for="copy in reduceMotion ? 1 : 2" :key="copy">
              <ULink raw
                v-for="(work, index) in worksWithCover"
                :key="`${copy}-${work.id}`"
                :href="work.link || '/works'"
                :target="work.link ? '_blank' : undefined"
                :rel="work.link ? 'noopener noreferrer' : undefined"
                class="work-card"
                :class="index % 2 ? 'tilt-right' : 'tilt-left'"
                :aria-hidden="copy > 1"
                :title="work.title"
              >
                <img :src="work.cover" :alt="work.title" loading="lazy" />
                <span class="work-card-caption">
                  <span class="work-card-title">{{ work.title }}</span>
                </span>
              </ULink>
            </template>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ArrowRight } from '@lucide/vue'

definePageMeta({ viewTransition: false })
useHead({ title: '马业坤' })

const blogStore = useBlogStore()

const reduceMotion = ref(false)
const worksLoading = computed(() => blogStore.workLoading)
onMounted(() => {
  reduceMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
})
await usePageLoad('home', async () => {
  await Promise.all([blogStore.fetchArticles(), blogStore.fetchWorks(), blogStore.fetchProfile()])
})

// 接口头像失效时回退到本地图片
const onAvatarError = (event: Event) => {
  const img = event.target as HTMLImageElement
  if (img.dataset.fallback) return
  img.dataset.fallback = '1'
  img.src = '/my.jpg'
}

const profile = computed(() => blogStore.profileData)
const currentYear = ref(new Date().getFullYear())

// ============ 首页姓名打字机效果（循环敲入 / 删除） ============
const HERO_NAME = 'oaken'
const typedName = ref('')
const typedChars = computed(() => typedName.value.split(''))

const TYPE_DELAY = 120
const DELETE_DELAY = 70
const HOLD_DELAY = 1800
const RESTART_DELAY = 600

let typingTimeout: number | undefined

onMounted(() => {
  // 尊重系统的“减少动态效果”设置，直接显示完整姓名
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    typedName.value = HERO_NAME
    return
  }

  let index = 0
  let deleting = false

  const tick = () => {
    if (!deleting) {
      index++
      typedName.value = HERO_NAME.slice(0, index)
      if (index === HERO_NAME.length) {
        deleting = true
        typingTimeout = window.setTimeout(tick, HOLD_DELAY)
      } else {
        typingTimeout = window.setTimeout(tick, TYPE_DELAY + Math.random() * 80)
      }
    } else {
      if (index > 1) {
        index--
        typedName.value = HERO_NAME.slice(0, index)
        typingTimeout = window.setTimeout(tick, DELETE_DELAY)
      } else {
        deleting = false
        typingTimeout = window.setTimeout(tick, RESTART_DELAY)
      }
    }
  }

  typingTimeout = window.setTimeout(tick, 400)
})

onUnmounted(() => {
  if (typingTimeout !== undefined) window.clearTimeout(typingTimeout)
})

// Hero 数据展示：全部来自后端真实数据
const heroStats = computed(() => [
  {
    value: blogStore.allArticles.filter(article => article.isRecommend === 1).length,
    label: '精华帖子',
  },
  { value: blogStore.allArticles.length, label: '博客文章' },
  {
    value:
      worksLoading.value && blogStore.allWorks.length === 0 ? '—' : blogStore.allWorks.length,
    label: '项目',
  },
])

// 首页文章列表：按发布时间倒序取前 4 篇
const homepageArticles = computed(() =>
  [...blogStore.allArticles]
    .sort((a, b) => {
      const ta = new Date(a.createdAt).getTime()
      const tb = new Date(b.createdAt).getTime()
      return (Number.isNaN(tb) ? 0 : tb) - (Number.isNaN(ta) ? 0 : ta)
    })
    .slice(0, 4),
)

const worksWithCover = computed(() => blogStore.allWorks.filter(work => Boolean(work.cover)))

// 日期格式化为「2026年11月23日」
const formatDate = (value: string) => {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!match) return value
  return `${match[1]}年${Number(match[2])}月${Number(match[3])}日`
}

// ============ 头像：三击进入管理后台 ============
const ADMIN_URL = 'http://api.mayekun.com/'
const TRIPLE_CLICK_WINDOW = 600
let avatarClickCount = 0
let avatarClickTimer: number | null = null

const onAvatarClick = () => {
  avatarClickCount += 1
  if (avatarClickTimer !== null) window.clearTimeout(avatarClickTimer)
  if (avatarClickCount >= 3) {
    avatarClickCount = 0
    avatarClickTimer = null
    window.location.href = ADMIN_URL
    return
  }
  avatarClickTimer = window.setTimeout(() => {
    avatarClickCount = 0
    avatarClickTimer = null
  }, TRIPLE_CLICK_WINDOW)
}

// ============ 头像悬停：连续冒出微信 emoji ============
const WECHAT_EMOJIS = [
  '😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣',
  '😊', '😇', '🙂', '😉', '😍', '🥰', '😘', '😜',
  '😝', '😎', '🤩', '🥳', '🤗', '🤭', '😋', '😚',
]

interface AvatarEmojiPop {
  id: number
  char: string
  x: number
  y: number
}

const avatarEmojis = ref<AvatarEmojiPop[]>([])
let avatarEmojiSeq = 0
let avatarEmojiTimer: number | null = null

const spawnAvatarEmoji = () => {
  const angle = Math.random() * Math.PI * 2
  avatarEmojis.value.push({
    id: ++avatarEmojiSeq,
    char: WECHAT_EMOJIS[Math.floor(Math.random() * WECHAT_EMOJIS.length)]!,
    x: Math.round(Math.cos(angle) * (36 + Math.random() * 18)),
    y: Math.round(Math.sin(angle) * (30 + Math.random() * 16)),
  })
}

const startAvatarEmojis = () => {
  if (avatarEmojiTimer !== null) {
    window.clearInterval(avatarEmojiTimer)
    avatarEmojiTimer = null
  }
  spawnAvatarEmoji()
  avatarEmojiTimer = window.setInterval(spawnAvatarEmoji, 180)
}

const removeAvatarEmoji = (id: number) => {
  avatarEmojis.value = avatarEmojis.value.filter(item => item.id !== id)
}

// 正在下落的 emoji 忽略上浮动画结束事件，避免提前消失
const fallingEmojiIds = new Set<number>()

const onAvatarEmojiAnimationEnd = (id: number) => {
  if (fallingEmojiIds.has(id)) return
  removeAvatarEmoji(id)
}

// 鼠标移开：已经升起的 emoji 从当前位置全部掉落
const fallAvatarEmoji = (el: HTMLElement, item: AvatarEmojiPop) => {
  const style = getComputedStyle(el)
  const from = style.transform === 'none' ? 'matrix(1, 0, 0, 1, 0, 0)' : style.transform
  const opacity = style.opacity
  const side = item.x < 0 ? -1 : 1
  const nearEdge = Math.abs(item.x) > 20
  const driftX = nearEdge
    ? side * (20 + Math.random() * 18)
    : Math.round((Math.random() - 0.5) * 18)
  const roll = nearEdge
    ? side * (70 + Math.random() * 60)
    : Math.round((Math.random() - 0.5) * 90)

  const anim = el.animate(
    [
      { transform: from, opacity, offset: 0 },
      {
        transform: `${from} translate(${driftX}px, 92px) rotate(${roll * 0.6}deg)`,
        opacity,
        offset: 0.6,
      },
      {
        transform: `${from} translate(${driftX}px, 152px) rotate(${roll}deg)`,
        opacity: 0,
        offset: 1,
      },
    ],
    { duration: 620, easing: 'cubic-bezier(0.45, 0, 0.9, 0.6)', fill: 'forwards' },
  )
  fallingEmojiIds.add(item.id)
  anim.finished
    .then(() => {
      fallingEmojiIds.delete(item.id)
      removeAvatarEmoji(item.id)
    })
    .catch(() => {})
}

const stopAvatarEmojis = () => {
  if (avatarEmojiTimer !== null) {
    window.clearInterval(avatarEmojiTimer)
    avatarEmojiTimer = null
  }
  document.querySelectorAll<HTMLElement>('.avatar-emoji').forEach(el => {
    const id = Number(el.dataset.id)
    const item = avatarEmojis.value.find(emoji => emoji.id === id)
    if (item) fallAvatarEmoji(el, item)
  })
}

onUnmounted(() => {
  stopAvatarEmojis()
  if (avatarClickTimer !== null) window.clearTimeout(avatarClickTimer)
})
</script>

<style scoped>
.home-page {
  padding-top: 64px;
}

.home-shell {
  width: 100%;
  max-width: 1024px;
  margin: 0 auto;
  padding: 0 24px 24px;
}

/* 两栏：左资料 / 右文章 */
.home-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 48px;
  padding: 72px 0 32px;
}

/* ============ 左侧资料 ============ */
.profile-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.avatar-wrap {
  position: relative;
}

.avatar-hit {
  position: relative;
  display: block;
  width: 128px;
  height: 160px;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

/* 头像悬停冒出的 emoji */
.avatar-emoji-layer {
  position: absolute;
  inset: 0;
  z-index: 2;
  overflow: visible;
  pointer-events: none;
}

.avatar-emoji {
  position: absolute;
  left: 50%;
  top: 50%;
  font-size: 20px;
  line-height: 1;
  pointer-events: none;
  user-select: none;
  will-change: transform, opacity;
  animation: avatar-emoji-pop 0.95s ease-out forwards;
}

@keyframes avatar-emoji-pop {
  0% {
    opacity: 0;
    transform: translate(calc(-50% + var(--x)), calc(-50% + var(--y))) scale(0.4);
  }
  18% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translate(calc(-50% + var(--x)), calc(-50% + var(--y) - 68px)) scale(1.1);
  }
}

.avatar {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 28%;
  border-radius: 16px;
  box-shadow: var(--shadow-xl);
  position: relative;
  z-index: 1;
}

.avatar-ring {
  position: absolute;
  inset: 0;
  border-radius: 16px;
  border: 1px solid var(--border-color);
  z-index: 0;
  pointer-events: none;
}

.dark .avatar-ring {
  border-color: rgba(255, 255, 255, 0.16);
}

/* 姓名：衬线体 + 终端打字机 */
.profile-name {
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 24px 0 0.5em;
  font-family: var(--font-serif);
  font-size: 2.25rem;
  font-weight: 500;
  line-height: 1.1;
  letter-spacing: -0.02em;
  color: var(--text-primary);
}

@media (min-width: 640px) {
  .profile-name {
    font-size: 2.5rem;
  }
}

.terminal-line {
  display: inline-flex;
  align-items: center;
  gap: 0.15em;
}

.terminal-prompt {
  font-family: var(--font-mono);
  font-size: 0.55em;
  font-weight: 600;
  line-height: 1;
  color: var(--primary-color);
  transform: translateY(0.4em);
  user-select: none;
}

.terminal-prompt-balance {
  visibility: hidden;
}

.typing-wrap {
  position: relative;
  display: inline-block;
}

.typing-placeholder {
  visibility: hidden;
}

.typing-live {
  position: absolute;
  top: 0;
  left: 0;
  line-height: inherit;
  white-space: nowrap;
}

.typed-char {
  display: inline-block;
  animation: typed-char-in 0.18s ease-out both;
}

@keyframes typed-char-in {
  from {
    opacity: 0;
    transform: translateY(0.08em);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

.typing-caret {
  display: inline-block;
  flex: none;
  width: 2px;
  height: 1em;
  margin-left: 3px;
  background: var(--primary-color);
  transform: translateY(0.12em);
  animation: caret-blink 1s step-end infinite;
}

@keyframes caret-blink {
  0%,
  50% {
    opacity: 1;
  }
  50.01%,
  100% {
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .typed-char {
    animation: none;
  }

  .typing-caret {
    animation: none;
  }
}

.profile-subtitle {
  margin: 8px 0 0;
  font-size: 0.875rem;
  font-weight: 500;
  letter-spacing: 0.02em;
  color: var(--text-secondary);
}

.profile-stats {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 32px;
  margin-top: 20px;
}

.profile-stat {
  text-align: center;
}

.profile-stat-value {
  margin: 0;
  font-family: var(--font-serif);
  font-size: 1.875rem;
  font-weight: 500;
  line-height: 1;
  color: var(--text-primary);
}

.profile-stat-label {
  margin: 6px 0 0;
  font-size: 0.75rem;
  letter-spacing: 0.02em;
  color: var(--text-tertiary);
}

.profile-socials {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-top: 28px;
}

.social-item {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 1px solid var(--border-color);
  background: var(--bg-primary);
  color: var(--text-primary);
  transition: border-color 0.2s ease, background-color 0.2s ease;
  -webkit-tap-highlight-color: transparent;
}

.social-item svg {
  width: 18px;
  height: 18px;
}

.profile-icp {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 28px;
  font-size: 0.875rem;
  color: var(--text-tertiary);
  transition: color 0.2s ease;
}

.profile-icp img {
  width: 14px;
  height: 14px;
}

@media (hover: hover) and (pointer: fine) {
  .profile-icp:hover {
    color: var(--text-primary);
  }
}

.profile-copyright {
  margin: 8px 0 0;
  font-size: 0.875rem;
  color: var(--text-tertiary);
}

@media (hover: hover) and (pointer: fine) {
  .social-item:hover {
    border-color: var(--text-tertiary);
    background: var(--bg-secondary);
  }
}

/* ============ 右侧最新文章 ============ */
.latest-col {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.section-label {
  margin: 0;
  font-size: 0.875rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  color: var(--text-tertiary);
}

.latest-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}

.latest-list {
  list-style: none;
  margin: 0;
  padding: 0;
  border-top: 1px solid var(--border-color);
  border-bottom: 1px solid var(--border-color);
}

.latest-list li + li {
  border-top: 1px solid var(--border-color);
}

.latest-item {
  display: grid;
  gap: 8px;
  padding: 16px 0;
  -webkit-tap-highlight-color: transparent;
}

@media (min-width: 640px) {
  .latest-item {
    grid-template-columns: 9.5rem minmax(0, 1fr);
    gap: 24px;
  }
}

.latest-date {
  padding-top: 4px;
  font-size: 0.875rem;
  font-variant-numeric: tabular-nums;
  color: var(--text-tertiary);
}

.latest-body {
  min-width: 0;
}

.latest-title {
  margin: 0 0 0.5em;
  overflow-wrap: anywhere;
  font-size: 1.125rem;
  font-weight: 600;
  line-height: 1.4;
  color: var(--text-primary);
  transition: color 0.2s ease;
  text-wrap: balance;
}

.latest-summary {
  overflow-wrap: anywhere;
  margin: 4px 0 0;
  font-size: 0.875rem;
  line-height: 1.6;
  color: var(--text-tertiary);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-wrap: pretty;
}

.latest-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}

.latest-tag {
  padding: 2px 8px;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-full);
  font-size: 0.75rem;
  color: var(--text-tertiary);
}

@media (hover: hover) and (pointer: fine) {
  .latest-item:hover .latest-title {
    color: var(--primary-color);
  }
}

.latest-all {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 0;
  font-size: 0.75rem;
  line-height: 1;
  color: var(--text-tertiary);
  white-space: nowrap;
  transition: color 0.2s ease;
}

@media (hover: hover) and (pointer: fine) {
  .latest-all:hover {
    color: var(--text-primary);
  }
}

/* ============ 作品带 ============ */
.works-band {
  margin-top: 24px;
  border-top: 1px solid var(--border-color);
  padding-top: 24px;
}

.works-viewport {
  overflow: hidden;
  margin-top: 16px;
  padding: 8px 0;
  -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 4%, #000 96%, transparent 100%);
  mask-image: linear-gradient(to right, transparent 0%, #000 4%, #000 96%, transparent 100%);
}

.works-track {
  display: flex;
  width: max-content;
  animation: works-marquee 50s linear infinite;
}

.works-track.is-static {
  animation: none;
}

.works-band:hover .works-track,
.works-band:focus-within .works-track {
  animation-play-state: paused;
}

@keyframes works-marquee {
  from {
    transform: translate3d(0, 0, 0);
  }
  to {
    transform: translate3d(-50%, 0, 0);
  }
}

.work-card {
  position: relative;
  display: block;
  flex-shrink: 0;
  width: 320px;
  height: 192px;
  margin-right: 12px;
  overflow: hidden;
  border-radius: 12px;
  border: 1px solid var(--border-color);
  background: var(--bg-tertiary);
  box-shadow: var(--shadow-sm);
  transition: transform 0.25s ease, border-color 0.25s ease;
  -webkit-tap-highlight-color: transparent;
}

.work-card.tilt-left {
  transform: rotate(-1.5deg);
}

.work-card.tilt-right {
  transform: rotate(1.5deg);
}

.work-card img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.work-card-caption {
  position: absolute;
  inset: auto 0 0 0;
  display: block;
  padding: 48px 16px 16px;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.75), rgba(0, 0, 0, 0.3) 55%, transparent);
}

.work-card-title {
  display: block;
  font-family: var(--font-serif);
  font-size: 1.5rem;
  font-weight: 500;
  letter-spacing: -0.01em;
  color: #ffffff;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

@media (min-width: 640px) {
  .work-card {
    width: 352px;
  }
}

@media (hover: hover) and (pointer: fine) {
  .work-card:hover {
    transform: rotate(0deg);
    border-color: var(--text-tertiary);
  }

  .work-card:hover img {
    transform: scale(1.03);
  }
}

/* 骨架 */
.work-skeleton {
  flex-shrink: 0;
  width: 320px;
  height: 192px;
  margin-right: 12px;
  border-radius: 12px;
  background: linear-gradient(
      90deg,
      var(--bg-tertiary) 25%,
      var(--bg-secondary) 37%,
      var(--bg-tertiary) 63%
    )
    0 0 / 400% 100%;
  animation: work-skeleton-shimmer 1.4s ease infinite;
}

@keyframes work-skeleton-shimmer {
  from {
    background-position: 100% 0;
  }
  to {
    background-position: 0 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .works-track {
    animation: none;
  }

  .works-viewport {
    overflow-x: auto;
    scrollbar-width: none;
  }

  .works-viewport::-webkit-scrollbar {
    display: none;
  }

  .work-skeleton {
    animation: none;
  }
}

/* ============ 响应式 ============ */
@media (max-width: 639px) {
  .profile-socials {
    flex-wrap: wrap;
    justify-content: center;
  }

  .avatar-hit {
    width: 108px;
    height: 128px;
  }

  .works-track {
    animation-duration: 40s;
  }
}

@media (min-width: 1024px) {
  .home-grid {
    grid-template-columns: 17rem minmax(0, 1fr);
    gap: 64px;
    padding: 72px 0 16px;
  }

  .profile-col {
    align-self: start;
  }
}

/* 高屏桌面：首页收进一屏，文章列表内部滚动，作品带固定在底部 */
@media (min-width: 1024px) and (min-height: 900px) {
  .home-page {
    height: 100vh;
    overflow: hidden;
  }

  .home-shell {
    display: flex;
    flex-direction: column;
    height: 100%;
    padding-bottom: 24px;
  }

  .home-grid {
    flex: 1;
    min-height: 0;
    padding-top: 64px;
  }

  .profile-col {
    min-height: 0;
  }

  .profile-name {
    margin-top: 20px;
  }

  .profile-stats {
    margin-top: 16px;
  }

  .profile-socials {
    margin-top: 16px;
  }

  .profile-icp {
    margin-top: 16px;
  }

  .profile-copyright {
    margin: 6px 0 0;
  }

  .latest-col {
    min-height: 0;
  }

  .latest-scroll {
    min-height: 0;
    flex: 1;
    overflow-y: auto;
    scrollbar-width: none;
    -webkit-mask-image: linear-gradient(to bottom, #000 calc(100% - 32px), transparent);
    mask-image: linear-gradient(to bottom, #000 calc(100% - 32px), transparent);
  }

  .latest-scroll::-webkit-scrollbar {
    display: none;
  }

  .works-band {
    flex: none;
    margin-top: 16px;
  }
}
</style>
