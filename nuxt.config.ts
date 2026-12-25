export default defineNuxtConfig({
  compatibilityDate: '2026-12-25',
  ssr: false,
  modules: ['@nuxtjs/tailwindcss'],
  tailwindcss: { cssPath: '~/assets/css/main.css' },
  typescript: { strict: true },
  components: [{ path: '~/components', pathPrefix: false }],
  runtimeConfig: {
    public: {
      // Override with NUXT_PUBLIC_API_BASE
      apiBase: 'http://localhost:8000/api/v1/',
    },
  },
  app: {
    head: {
      title: 'KReach',
      htmlAttrs: { lang: 'en' },
      meta: [{ name: 'robots', content: 'noindex' }],
    },
  },
});
