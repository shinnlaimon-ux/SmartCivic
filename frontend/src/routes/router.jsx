import { useCallback, useEffect, useState } from 'react';
import {
  RouterContext,
  normalizePath,
  useLocation,
  useNavigate,
} from './routerHooks';

export function RouterProvider({ children }) {
  const [location, setLocation] = useState(() => ({
    pathname: normalizePath(window.location.pathname),
    search: window.location.search || '',
  }));

  useEffect(() => {
    const handlePopState = () => {
      setLocation({
        pathname: normalizePath(window.location.pathname),
        search: window.location.search || '',
      });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((to, options = {}) => {
    if (typeof to === 'number') {
      window.history.go(to);
      return;
    }
    const [rawPath, rawSearch] = to.split('?');
    const pathname = normalizePath(rawPath);
    const search = rawSearch ? `?${rawSearch}` : '';
    const full = `${pathname}${search}`;

    if (options.replace) {
      window.history.replaceState({}, '', full);
    } else {
      window.history.pushState({}, '', full);
    }
    setLocation({ pathname, search });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <RouterContext.Provider value={{ location, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export function Link({ to, onClick, children, ...rest }) {
  const navigate = useNavigate();

  const handleClick = (e) => {
    if (onClick) onClick(e);
    if (
      e.defaultPrevented ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      rest.target === '_blank'
    ) {
      return;
    }
    e.preventDefault();
    navigate(to);
  };

  return (
    <a href={to} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}

export function NavLink({ to, end = false, className = '', children, ...rest }) {
  const { pathname } = useLocation();
  const targetPath = normalizePath(to);
  const isActive = end
    ? pathname === targetPath
    : pathname === targetPath ||
      (targetPath !== '/' && pathname.startsWith(`${targetPath}/`));

  const resolvedClass =
    typeof className === 'function'
      ? className({ isActive })
      : [className, isActive ? 'on' : ''].filter(Boolean).join(' ');

  return (
    <Link to={to} className={resolvedClass} {...rest}>
      {children}
    </Link>
  );
}
