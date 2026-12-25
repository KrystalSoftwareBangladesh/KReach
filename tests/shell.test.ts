import { mountSuspended } from '@nuxt/test-utils/runtime';
import { describe, expect, it } from 'vitest';

import UiButton from '~/components/ui/UiButton.vue';
import Layout from '~/layouts/default.vue';
import { navigation } from '~/utils/navigation';

describe('UiButton', () => {
  it('is a plain button unless asked to submit', async () => {
    const button = await mountSuspended(UiButton);
    expect(button.attributes('type')).toBe('button');
  });

  it('cannot be pressed while busy', async () => {
    const button = await mountSuspended(UiButton, { props: { busy: true } });
    expect(button.attributes('disabled')).toBeDefined();
    expect(button.attributes('aria-busy')).toBe('true');
  });
});

describe('app shell', () => {
  it('links every navigation entry to a page that exists', () => {
    const router = useRouter();
    for (const item of navigation) {
      expect(router.resolve(item.to).matched.length).toBeGreaterThan(0);
    }
  });

  it('switches theme', async () => {
    const layout = await mountSuspended(Layout);
    const before = document.documentElement.classList.contains('dark');
    await layout.get('[aria-label$="theme"]').trigger('click');
    expect(document.documentElement.classList.contains('dark')).toBe(!before);
  });
});
