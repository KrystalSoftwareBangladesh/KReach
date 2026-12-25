import { useDark, useToggle } from '@vueuse/core';

/** Light or dark, following the system until the user chooses. */
export const useTheme = () => {
  const isDark = useDark({ storageKey: 'kreach-theme' });
  const toggle = useToggle(isDark);
  return { isDark, toggle: () => toggle() };
};
