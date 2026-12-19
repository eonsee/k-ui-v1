export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },

  modules: ['@nuxt/ui'],

  css: ['~/assets/css/main.css'],

  app: {
    head: {
      htmlAttrs: {
        lang: 'zh-CN',
        'data-season': 'summer',
      },
      title: '马业坤-每一步，都算数',
      meta: [
        {
          name: 'description',
          content:
            '从代码到诗词，从山河远阔到人间烟火，每一个记录都会成为历史的脚本。个人技术博客，分享Java后端、Vue前端、服务器运维、项目部署等开发实战经验与踩坑记录。',
        },
        {
          name: 'keywords',
          content: '马业坤,博客,现代流行博客,全栈开发,Java,Vue,服务器部署,前端开发,mayekun,oaken',
        },
        { name: 'language', content: 'Chinese' },
        { name: 'country', content: 'CN' },
        { name: 'robots', content: 'index,follow' },
        { name: 'baidu-transform', content: '0' },
        { property: 'og:type', content: 'website' },
        { property: 'og:title', content: '马业坤 - 每一步 | 都算数' },
        {
          property: 'og:description',
          content:
            '从代码到诗词，从山河远阔到人间烟火，每一个记录都会成为历史的脚本。个人技术博客，分享Java后端、Vue前端、服务器运维、项目部署等开发实战经验与踩坑记录。',
        },
        { property: 'og:image', content: 'https://www.mayekun.com/favicon.png' },
        { property: 'og:locale', content: 'zh_CN' },
        { name: 'twitter:card', content: 'summary_large_image' },
      ],
      link: [
        { rel: 'icon', type: 'image/png', href: '/favicon.png' },
        { rel: 'preload', href: '/fonts/space-grotesk.woff2', as: 'font', type: 'font/woff2', crossorigin: '' },
        { rel: 'preload', href: '/fonts/jetbrains-mono.woff2', as: 'font', type: 'font/woff2', crossorigin: '' },
        { rel: 'preload', href: '/fonts/source-serif-4.woff2', as: 'font', type: 'font/woff2', crossorigin: '' },
        {
          rel: 'preload',
          href: '/fonts/source-serif-4-italic.woff2',
          as: 'font',
          type: 'font/woff2',
          crossorigin: '',
        },
      ],
      script: [
        {
          innerHTML: `(() => { try { const saved = localStorage.getItem('theme'); const dark = saved === 'dark' || (saved !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches); const root = document.documentElement; root.classList.toggle('dark', dark); root.setAttribute('data-theme', dark ? 'dark' : 'light'); root.setAttribute('data-season', 'summer'); } catch (e) {} })()`,
          tagPosition: 'head',
        },
        {
          type: 'application/ld+json',
          innerHTML: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Person',
            name: '马业坤',
            url: 'https://www.mayekun.com',
            image: 'https://www.mayekun.com/my.jpg',
            jobTitle: '全栈开发工程师',
            description: '从代码到诗词，从山河远阔到人间烟火，每一个记录都会成为历史的脚本。',
            sameAs: ['https://github.com/eonsee'],
          }),
        },
      ],
    },
  },

  colorMode: {
    preference: 'system',
    fallback: 'light',
    storageKey: 'theme',
    classSuffix: '',
  },

  ui: {
    fonts: false,
  },

  experimental: {
    viewTransition: true,
  },

  runtimeConfig: {
    apiBase: 'http://api.mayekun.com/admin',
    public: {
      apiBase: '/admin',
      siteUrl: 'https://www.mayekun.com',
      baiduId: '',
    },
  },

  nitro: {
    devProxy: {
      '/admin': {
        target: 'http://api.mayekun.com/admin',
        changeOrigin: true,
      },
      '/upload': {
        target: 'http://api.mayekun.com/upload',
        changeOrigin: true,
      },
    },
  },

  typescript: {
    strict: false,
  },
})
