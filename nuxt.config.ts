export default defineNuxtConfig({
  compatibilityDate: '2026-12-25',
  ssr: false,
  // Keep the loading indicator until the session check has finished.
  experimental: { spaLoadingTemplateLocation: 'body' },
  modules: ['@nuxtjs/tailwindcss', '@pinia/nuxt'],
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
      // Applies the theme before the app starts, so nothing flashes light.
      script: [{
        innerHTML: "try{var t=localStorage.getItem('kreach-theme');if(t==='dark'||((!t||t==='auto')&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}",
      }],
    },
  },
});
