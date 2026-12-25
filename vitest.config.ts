import { defineVitestConfig } from '@nuxt/test-utils/config';

export default defineVitestConfig({
  test: {
    environment: 'nuxt',
    // A request a test forgets to fake must reach nothing.
    env: { NUXT_PUBLIC_API_BASE: 'http://api.invalid/api/v1/' },
  },
});
