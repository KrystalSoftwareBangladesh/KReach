/**
 * Calls `task` every few seconds while `active`, and not while the page is
 * hidden. One call at a time; stops with the component.
 */
export function usePoll(task: () => Promise<unknown>, active: () => boolean, every = 5000) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let stopped = false;

  function schedule() {
    clearTimeout(timer);
    if (stopped || !active()) return;
    timer = setTimeout(async () => {
      if (!document.hidden) await task().catch(() => undefined);
      schedule();
    }, every);
  }

  watch(active, schedule, { immediate: true });
  onScopeDispose(() => {
    stopped = true;
    clearTimeout(timer);
  });
}
