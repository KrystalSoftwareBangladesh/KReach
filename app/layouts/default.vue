<script setup lang="ts">
import { Menu, Moon, PanelLeft, Sun, X } from '@lucide/vue';

const { isDark, toggle } = useTheme();
const collapsed = ref(false);
const drawer = ref<HTMLDialogElement>();

const brands = useBrandStore();
const accent = computed(() =>
  brands.current?.accent_color ? { borderTopColor: brands.current.accent_color } : undefined,
);

const route = useRoute();
watch(() => route.fullPath, () => drawer.value?.close());
</script>

<template>
  <div class="flex min-h-screen">
    <aside
      class="sticky top-0 hidden h-screen shrink-0 flex-col border-r border-t-4 border-t-brand-accent bg-card lg:flex"
      :class="collapsed ? 'w-20' : 'w-64'"
      :style="accent"
    >
      <div class="flex h-16 items-center justify-center border-b px-4">
        <span class="text-base font-semibold">{{ collapsed ? 'K' : 'KReach' }}</span>
      </div>
      <AppNavigation :collapsed="collapsed" />
    </aside>

    <!-- A native modal dialog: traps focus and closes on Escape. -->
    <dialog
      ref="drawer"
      class="m-0 h-full max-h-full w-72 max-w-[85vw] border-r bg-card p-0 text-foreground backdrop:bg-black/60"
      @click.self="drawer?.close()"
    >
      <div class="flex h-16 items-center justify-between border-b px-4">
        <span class="text-base font-semibold">KReach</span>
        <UiButton variant="ghost" size="icon" aria-label="Close menu" title="Close menu" @click="drawer?.close()">
          <X class="h-4 w-4" aria-hidden="true" />
        </UiButton>
      </div>
      <AppNavigation />
    </dialog>

    <div class="flex min-w-0 flex-1 flex-col">
      <header class="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-card px-4 lg:px-6">
        <UiButton variant="ghost" size="icon" class="lg:hidden" aria-label="Open menu" title="Open menu" @click="drawer?.showModal()">
          <Menu class="h-4 w-4" aria-hidden="true" />
        </UiButton>
        <UiButton
          variant="ghost"
          size="icon"
          class="!hidden lg:!inline-flex"
          :aria-label="collapsed ? 'Expand sidebar' : 'Collapse sidebar'"
          :title="collapsed ? 'Expand sidebar' : 'Collapse sidebar'"
          @click="collapsed = !collapsed"
        >
          <PanelLeft class="h-4 w-4" aria-hidden="true" />
        </UiButton>
        <BrandSwitcher class="ml-2" />
        <div class="ml-auto flex min-w-0 items-center gap-2">
          <UiButton
            variant="ghost"
            size="icon"
            :aria-label="isDark ? 'Use light theme' : 'Use dark theme'"
            :title="isDark ? 'Use light theme' : 'Use dark theme'"
            @click="toggle"
          >
            <Sun v-if="isDark" class="h-4 w-4" aria-hidden="true" />
            <Moon v-else class="h-4 w-4" aria-hidden="true" />
          </UiButton>
          <AppUserMenu />
        </div>
      </header>
      <main class="flex-1 p-4 lg:p-6">
        <slot />
      </main>
    </div>
  </div>
</template>
