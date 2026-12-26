/** The open dialog lives in the URL: `?dialog=new` or `?dialog=<id>`. */
export const useDialogQuery = () => {
  const route = useRoute();
  const router = useRouter();

  const dialog = computed(() => {
    const value = route.query.dialog;
    return typeof value === 'string' && /^(new|\d+)$/.test(value) ? value : null;
  });
  const open = (value: 'new' | number) =>
    router.push({ query: { ...route.query, dialog: String(value) } });
  const close = () => router.replace({ query: { ...route.query, dialog: undefined } });

  return { dialog, open, close };
};
