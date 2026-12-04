import { useEffect, useState } from 'react';

// Lightweight History API router for CivicSense (zero extra dependencies).
// Preserves shared React state across /, /admin, /admin/reports, and /admin/reports/:id.

export function normalizePathname(pathname) {
  if (!pathname || pathname === '/') return '/';
  return pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
}

export function navigate(to, options = {}) {
  const target = normalizePathname(to);
  if (window.location.pathname !== target) {
    window.history.pushState(options.state ?? null, '', target);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }
  if (!options.preserveScroll) {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
}

export function usePathname() {
  const [pathname, setPathname] = useState(() =>
    normalizePathname(window.location.pathname)
  );

  useEffect(() => {
    const handlePopState = () => {
      setPathname(normalizePathname(window.location.pathname));
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  return pathname;
}
