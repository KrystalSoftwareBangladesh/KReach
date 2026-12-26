<script setup lang="ts">
const brands = useBrandStore();
const router = useRouter();

const options = computed(() =>
  brands.active.map((brand) => ({ value: String(brand.id), label: brand.name })),
);

async function change(value: string) {
  // Filters and open dialogs belong to the brand being left.
  await router.replace({ query: {} });
  brands.select(Number(value));
}
</script>

<template>
  <div v-if="brands.current" class="flex min-w-0 items-center gap-2">
    <span
      class="h-2.5 w-2.5 shrink-0 rounded-full bg-brand-accent"
      :style="brands.current.accent_color ? { backgroundColor: brands.current.accent_color } : undefined"
      aria-hidden="true"
    />
    <UiSelect
      label="Brand"
      hide-label
      class="w-32 sm:w-52"
      :options="options"
      :model-value="String(brands.current.id)"
      @update:model-value="change"
    />
  </div>
</template>
