import { useAuth } from '../../context/useAppContexts';
import { useTranslation } from '../../hooks/useTranslation';
import { NavLink } from '../../routes/router';

export function MobileBottomNav() {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();

  const links = isAuthenticated
    ? [
        { to: '/', labelKey: 'nav.home' },
        { to: '/register', labelKey: 'nav.registerShort' },
        { to: '/complaints', labelKey: 'nav.complaintsShort' },
        { to: '/faq', labelKey: 'nav.faq' },
        { to: '/announcements', labelKey: 'nav.newsShort' },
        { to: '/profile', labelKey: 'nav.profile' },
      ]
    : [
        { to: '/', labelKey: 'nav.home' },
        { to: '/faq', labelKey: 'nav.faq' },
        { to: '/announcements', labelKey: 'nav.newsShort' },
        { to: '/login', labelKey: 'nav.login' },
        { to: '/signup', labelKey: 'nav.registerShort' },
      ];

  return (
    <nav className="bn" aria-label="Mobile">
      {links.map((item) => (
        <NavLink key={item.to} to={item.to} end={item.to === '/'}>
          {t(item.labelKey)}
        </NavLink>
      ))}
    </nav>
  );
}
