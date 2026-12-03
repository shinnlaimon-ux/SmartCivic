import { createContext, useContext } from 'react';

export const RouterContext = createContext(null);

export function normalizePath(path) {
  if (!path) return '/';
  const clean = path.split('?')[0];
  if (clean.length > 1 && clean.endsWith('/')) {
    return clean.slice(0, -1);
  }
  return clean;
}

export function matchPath(pattern, pathname) {
  const normPattern = normalizePath(pattern);
  const normPath = normalizePath(pathname);

  if (normPattern === normPath) return {};

  const patternParts = normPattern.split('/').filter(Boolean);
  const pathParts = normPath.split('/').filter(Boolean);
  if (patternParts.length !== pathParts.length) return null;

  const params = {};
  for (let i = 0; i < patternParts.length; i += 1) {
    const seg = patternParts[i];
    const val = pathParts[i];
    if (seg.startsWith(':')) {
      params[seg.slice(1)] = decodeURIComponent(val);
    } else if (seg !== val) {
      return null;
    }
  }
  return params;
}

export function useLocation() {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error('useLocation must be used inside RouterProvider');
  return ctx.location;
}

export function useNavigate() {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error('useNavigate must be used inside RouterProvider');
  return ctx.navigate;
}
