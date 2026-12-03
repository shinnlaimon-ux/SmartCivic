import { useState } from 'react';
import { useAuth, useData, useTheme } from '../../context/useAppContexts';
import { useTranslation } from '../../hooks/useTranslation';
import { Link, NavLink } from '../../routes/router';
import { Avatar } from '../common/Avatar';
import { Button } from '../common/Button';
import { Card } from '../common/Card';
import { LanguageSelector } from './LanguageSelector';

export function CitizenNavbar() {
  const { t } = useTranslation();
  const { toggleTheme } = useTheme();
  const { isAuthenticated, citizenProfile } = useAuth();
  const { complaints } = useData();
  const [alertsOpen, setAlertsOpen] = useState(false);

  const navLinks = isAuthenticated
    ? [
        { to: '/', labelKey: 'nav.home' },
        { to: '/register', labelKey: 'nav.registerComplaint' },
        { to: '/complaints', labelKey: 'nav.myComplaints' },
        { to: '/faq', labelKey: 'nav.faq' },
        { to: '/announcements', labelKey: 'nav.announcements' },
        { to: '/profile', labelKey: 'nav.profile' },
      ]
    : [
        { to: '/', labelKey: 'nav.home' },
        { to: '/faq', labelKey: 'nav.faq' },
        { to: '/announcements', labelKey: 'nav.announcements' },
      ];

  const activeAlerts = complaints
    .filter((c) => c.status === 'In Progress' || c.status === 'Under Review')
    .slice(0, 3);

  return (
    <header className="nav">
      <Link className="logo" to="/">
        {t('nav.brand')}
      </Link>
      <nav className="nl" aria-label="Main">
        {navLinks.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.to === '/'}>
            {t(item.labelKey)}
          </NavLink>
        ))}
      </nav>
      <span className="sp" />
      <LanguageSelector />
      <Button variant="secondary" onClick={toggleTheme}>
        {t('nav.theme')}
      </Button>

      {isAuthenticated ? (
        <>
          <div className="alerts-popover">
            <Button
              variant="secondary"
              onClick={() => setAlertsOpen((prev) => !prev)}
              aria-expanded={alertsOpen}
            >
              {t('nav.alerts')}{' '}
              <span className="bd rev">{activeAlerts.length}</span>
            </Button>
            {alertsOpen && (
              <Card className="alerts-panel" tinted>
                <div className="row">
                  <h3>{t('nav.alerts')}</h3>
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => setAlertsOpen(false)}
                  >
                    ×
                  </button>
                </div>
                {activeAlerts.length === 0 ? (
                  <p style={{ fontSize: 13 }}>{t('common.noResults')}</p>
                ) : (
                  activeAlerts.map((item) => (
                    <Link
                      key={item.id}
                      to={`/complaints/${item.id}`}
                      onClick={() => setAlertsOpen(false)}
                      style={{
                        color: 'var(--tx)',
                        textDecoration: 'none',
                        fontSize: 13,
                      }}
                    >
                      <b>{item.id}</b> · {item.title}
                    </Link>
                  ))
                )}
              </Card>
            )}
          </div>
          <Link to="/profile" style={{ textDecoration: 'none' }}>
            <Avatar
              initials={citizenProfile?.initials || 'CS'}
              name={citizenProfile?.full_name || 'Citizen'}
            />
          </Link>
        </>
      ) : (
        <div className="row" style={{ gap: 8 }}>
          <Button variant="secondary" to="/login">
            {t('nav.login')}
          </Button>
          <Button to="/signup">{t('nav.registerShort')}</Button>
        </div>
      )}
    </header>
  );
}
