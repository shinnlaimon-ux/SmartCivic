import { useData } from '../../context/useAppContexts';
import { useTranslation } from '../../hooks/useTranslation';
import { Link, NavLink } from '../../routes/router';

export function StaffSidebar() {
  const { t } = useTranslation();
  const { config } = useData();

  const links = config?.staffNavLinks || [
    { to: '/staff', labelKey: 'nav.dashboard' },
    { to: '/staff/complaints', labelKey: 'nav.complaintManagement' },
    { to: '/staff/announcements', labelKey: 'nav.announcements' },
    { to: '/staff/profile', labelKey: 'nav.profile' },
  ];

  return (
    <aside className="side">
      <Link className="logo" to="/staff">
        {t('nav.brand')}
      </Link>
      <p style={{ marginBottom: 10 }}>{t('nav.staffPortalSubtitle')}</p>
      {links.map((item) => (
        <NavLink key={item.to} to={item.to} end={item.to === '/staff'}>
          {t(item.labelKey)}
        </NavLink>
      ))}
    </aside>
  );
}
