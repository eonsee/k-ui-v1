<template>
  <header
    class="app-header"
    :class="{ 'hide-blessings': hideBlessings, 'header-scrolled': isScrolled, 'header-menu-open': isMobileMenuOpen }"
  >
    <div class="container header-container">
      <NuxtLink to="/" class="logo" aria-label="oaken — 首页">
        <span class="logo-word">oaken</span>
      </NuxtLink>

      <nav ref="desktopNav" class="nav-menu" aria-label="主导航">
        <div v-for="(item, index) in menuItems" :key="item.path" class="nav-item">
          <NuxtLink
            :prefetch-on="{ visibility: true, interaction: true }"
            :to="item.path"
            :class="{ 'router-link-active': route.path === item.path || (item.path === '/articles' && route.path.startsWith('/article/')) }"
            class="nav-link"
          >
            <span class="nav-link-clip" aria-hidden="true">
              <span class="nav-link-bubble"></span>
            </span>
            <span class="nav-link-text">{{ item.name }}</span>
          </NuxtLink>
          <BlessingButton v-if="blessing" :character="blessing.charAt(index)" />
        </div>
      </nav>

      <div class="header-actions">
        <UButton
          class="theme-toggle"
          color="neutral"
          variant="ghost"
          size="md"
          square
          title="切换主题"
          aria-label="切换主题"
          @click="toggleTheme($event)"
        >
          <Sun class="theme-icon-sun" :size="20" :stroke-width="1.6" aria-hidden="true" />
          <Moon class="theme-icon-moon" :size="20" :stroke-width="1.6" aria-hidden="true" />
        </UButton>

        <UButton
          class="mobile-menu-btn"
          color="neutral"
          variant="ghost"
          size="md"
          square
          :aria-label="isMobileMenuOpen ? '关闭菜单' : '打开菜单'"
          :aria-expanded="isMobileMenuOpen"
          @click="toggleMobileMenu"
        >
          <X v-if="isMobileMenuOpen" :size="20" :stroke-width="1.6" aria-hidden="true" />
          <Menu v-else :size="20" :stroke-width="1.6" aria-hidden="true" />
        </UButton>
      </div>
    </div>
  </header>

  <!-- 移动端全屏菜单：从 header 下方滑下 -->
  <USlideover
    v-model:open="isMobileMenuOpen"
    side="top"
    title="站点导航"
    description="选择要访问的页面"
    :modal="false"
    :overlay="false"
    :close="false"
    :dismissible="false"
    :ui="{
      content: navigatingFromMenu ? 'mobile-menu-panel menu-navigating' : 'mobile-menu-panel',
      header: 'sr-only',
      body: 'mobile-menu-body',
    }"
  >
    <template #body>
      <nav ref="mobileNav" class="mobile-nav" aria-label="移动端导航">
        <div v-for="(item, index) in menuItems" :key="item.path" class="mobile-nav-item">
          <NuxtLink
            :prefetch-on="{ visibility: true, interaction: true }"
            :to="item.path"
            :class="{ 'router-link-active': route.path === item.path || (item.path === '/articles' && route.path.startsWith('/article/')) }"
            class="mobile-nav-link"
            @click="selectMobilePage"
          >
            <span class="mobile-nav-index">{{ String(index + 1).padStart(2, '0') }}</span>
            <span class="mobile-nav-label">{{ item.name }}</span>
          </NuxtLink>
          <BlessingButton v-if="blessing" :character="blessing.charAt(index)" />
        </div>
      </nav>

      <div class="mobile-menu-footer">
        <ULink :href="`mailto:${contactEmail}`" raw class="mobile-menu-email">{{ contactEmail }}</ULink>
        <span class="mobile-menu-tagline">每一步，都算数</span>
      </div>
    </template>
  </USlideover>
</template>

<script setup lang="ts">
import { Menu, Moon, Sun, X } from '@lucide/vue'
import BlessingButton from './BlessingButton.vue'

const blogStore = useBlogStore()
const contactEmail = computed(() => blogStore.profileData.email || 'info@mayekun.com')
const { toggleTheme } = useTheme()

const route = useRoute()

const isScrolled = ref(false)
const hideBlessings = ref(false)
const isMobileMenuOpen = ref(false)

const desktopNav = useTemplateRef('desktopNav')
const mobileNav = useTemplateRef('mobileNav')
const blessing = useHolidayBlessing()
useBlessingWind(() => {
  if (!blessing.value) return null
  if (isMobileMenuOpen.value) return mobileNav.value
  return hideBlessings.value ? null : desktopNav.value
})

const menuItems = [
  { name: '首页', path: '/' },
  { name: '文章', path: '/articles' },
  { name: '作品', path: '/works' },
  { name: '关于', path: '/about' },
]

const handleScroll = () => {
  hideBlessings.value = window.scrollY > 4
  isScrolled.value = window.scrollY > 40
}

const navigatingFromMenu = ref(false)
const selectMobilePage = () => {
  navigatingFromMenu.value = true
  closeMobileMenu()
}

const toggleMobileMenu = () => {
  navigatingFromMenu.value = false
  isMobileMenuOpen.value = !isMobileMenuOpen.value
}

const closeMobileMenu = () => {
  isMobileMenuOpen.value = false
}

const handleResize = () => {
  if (window.innerWidth > 768) closeMobileMenu()
}

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') closeMobileMenu()
}

// 非模态 Slideover 不接管页面滚动，这里自行锁定背景
watch(isMobileMenuOpen, open => {
  document.body.style.overflow = open ? 'hidden' : ''
})

// 路由变化时关闭菜单
watch(() => route.path, closeMobileMenu)

onMounted(() => {
  handleScroll()
  window.addEventListener('scroll', handleScroll, { passive: true })
  window.addEventListener('keydown', handleKeydown)
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  window.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('resize', handleResize)
  document.body.style.overflow = ''
})
</script>

<style scoped>
.app-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  height: 64px;
  background: transparent;
  border-bottom: 1px solid transparent;
  transition: background-color 0.3s ease, border-color 0.3s ease, backdrop-filter 0.3s ease;
}

/* 滚动后或菜单展开时：半透明背景 + 毛玻璃 + 底边框 */
.header-scrolled,
.header-menu-open {
  background: rgba(255, 255, 255, 0.88);
  -webkit-backdrop-filter: blur(20px);
  backdrop-filter: blur(20px);
  border-bottom-color: var(--border-color);
}

.dark .app-header.header-scrolled,
.dark .app-header.header-menu-open {
  background: rgba(0, 0, 0, 0.88);
}

.header-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
}

.logo {
  display: flex;
  align-items: center;
}

.logo-word {
  font-family: var(--font-serif);
  font-size: 1.125rem;
  font-style: italic;
  font-weight: 400;
  line-height: 1;
  letter-spacing: -0.01em;
  color: var(--text-primary);
}

.nav-menu {
  display: flex;
  align-items: center;
  gap: 4px;
}

.nav-link {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-full);
  padding: 6px 14px;
  font-size: 0.875rem;
  line-height: 1.25rem;
  font-weight: 500;
  color: var(--text-secondary);
  transition: color 80ms ease;
  touch-action: manipulation;
}

.nav-link:active,
.nav-link.router-link-active {
  transition: none;
  color: var(--text-primary);
}

.nav-link-clip {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: inherit;
  pointer-events: none;
}

.nav-item {
  position: relative;
  display: flex;
}

.nav-item .nav-blessing {
  position: absolute;
  top: calc(100% - 7px);
  left: calc(50% - 18px);
}

.hide-blessings .nav-blessing {
  visibility: hidden;
  opacity: 0;
}

.mobile-nav-item {
  display: flex;
  align-items: center;
  border-bottom: 1px solid var(--border-color);
}

.mobile-nav-item .nav-blessing {
  width: 44px;
  height: 44px;
  pointer-events: auto;
}

/* 悬停时从中心放大的圆形色块 */
.nav-link-bubble {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 180%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: rgba(15, 23, 42, 0.06);
  transform: translate(-50%, -50%) scale(0);
  transition: transform 120ms ease-out;
  pointer-events: none;
}

.dark .nav-link-bubble {
  background: rgba(248, 250, 252, 0.08);
}

/* 仅在支持悬停的精确指针设备上响应 hover，避免移动端点击后样式残留 */
@media (hover: hover) and (pointer: fine) {
  .nav-link:hover {
    color: var(--text-primary);
  }

  .nav-link:hover .nav-link-bubble {
    transform: translate(-50%, -50%) scale(1);
  }
}

.nav-link-text {
  position: relative;
  z-index: 1;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* 图标按钮悬停：与导航菜单项一致的圆形气泡 */
.theme-toggle,
.mobile-menu-btn {
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 1px solid transparent;
  color: var(--text-secondary);
  -webkit-tap-highlight-color: transparent;
  transition: background 0.18s ease, color 0.18s ease, border-color 0.18s ease;
}

@media (hover: hover) and (pointer: fine) {
  .theme-toggle:hover,
  .mobile-menu-btn:hover {
    background: rgba(15, 23, 42, 0.06);
    color: var(--text-primary);
    border-color: transparent;
  }
}

.dark .theme-toggle:hover,
.dark .mobile-menu-btn:hover {
  background: rgba(248, 250, 252, 0.08);
}

/* 触摸设备：按下时给即时反馈，松手即恢复，不做残留 */
@media (hover: none) {
  .theme-toggle:active,
  .mobile-menu-btn:active {
    background: rgba(15, 23, 42, 0.06);
    color: var(--text-primary);
    border-color: transparent;
  }

  .dark .theme-toggle:active,
  .dark .mobile-menu-btn:active {
    background: rgba(248, 250, 252, 0.08);
  }
}

.mobile-menu-btn {
  display: none;
}

.theme-icon-moon {
  display: none;
}

.dark .theme-icon-moon {
  display: block;
}

.dark .theme-icon-sun {
  display: none;
}

.mobile-nav {
  display: flex;
  flex-direction: column;
}

.mobile-nav-link {
  flex: 1;
  display: flex;
  align-items: baseline;
  gap: 16px;
  padding: 20px 0;
  font-size: clamp(1.9rem, 8vw, 2.8rem);
  font-weight: 500;
  line-height: 1.1;
  letter-spacing: -0.02em;
  color: var(--text-primary);
  -webkit-tap-highlight-color: transparent;
  transition: color 80ms ease;
  touch-action: manipulation;
}

.mobile-nav-link.router-link-active {
  color: var(--primary-color);
}

@media (hover: hover) and (pointer: fine) {
  .mobile-nav-link:hover {
    color: var(--primary-color);
  }
}

.mobile-nav-index {
  font-family: var(--font-mono);
  font-size: 0.8125rem;
  font-weight: 400;
  letter-spacing: 0.1em;
  color: var(--primary-color);
}

.mobile-menu-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  margin-top: auto;
  padding-top: 32px;
}

.mobile-menu-email {
  padding-bottom: 4px;
  border-bottom: 1px solid var(--border-color);
  font-size: 0.875rem;
  color: var(--text-secondary);
  transition: color 0.2s ease, border-color 0.2s ease;
}

@media (hover: hover) and (pointer: fine) {
  .mobile-menu-email:hover {
    color: var(--primary-color);
    border-color: var(--primary-color);
  }
}

.mobile-menu-tagline {
  font-size: 0.75rem;
  letter-spacing: 0.08em;
  color: var(--text-tertiary);
}

@media (max-width: 768px) {
  .nav-menu {
    display: none;
  }

  .mobile-menu-btn {
    display: flex;
  }
}
</style>
