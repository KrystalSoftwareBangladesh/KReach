export default defineNuxtRouteMiddleware(async (to) => {
  const auth = useAuthStore();
  const isPublic = to.meta.public === true;

  try {
    await auth.restore();
  } catch (error) {
    // The server is unreachable: public pages still open.
    if (isPublic) return;
    return abortNavigation(
      createError({ status: 503, message: toApiError(error).message, fatal: true }),
    );
  }

  if (!auth.isSignedIn && !isPublic) {
    return navigateTo({ path: '/login', query: { redirect: to.fullPath } });
  }
  if (auth.isSignedIn && to.path === '/login') {
    return navigateTo(safeRedirect(to.query.redirect));
  }
});
