import { useState } from 'react';
import { useAuth, useData, useTheme } from '../../context/useAppContexts';
import { useTranslation } from '../../hooks/useTranslation';
import { Link } from '../../routes/router';
import { useLocation, useNavigate } from '../../routes/routerHooks';
import { Avatar } from '../common/Avatar';
import { Button } from '../common/Button';
import { Card } from '../common/Card';
import { LanguageSelector } from './LanguageSelector';

export function StaffTopbar() {
  const { t } = useTranslation();
  const { toggleTheme } = useTheme();
  const { staffProfile } = useAuth();
  const { complaints, globalSearch, setGlobalSearch } = useData();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [alertsOpen, setAlertsOpen] = useState(false);

  const pendingAlerts = complaints
    .filter((c) => c.status === 'Submitted' || c.status === 'Under Review')
    .slice(0, 3);

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter' && pathname !== '/staff/complaints') {
      navigate('/staff/complaints');
    }
  };

  return (
    <header className="nav">
      <input
        className="f"
        style={{ maxWidth: 380 }}
        placeholder={t('nav.searchComplaintsOrIds')}
        aria-label="Search"
        value={globalSearch}
        onChange={(e) => setGlobalSearch(e.target.value)}
        onKeyDown={handleSearchKeyDown}
      />
      <span className="sp" />
      <LanguageSelector />
      <Button variant="secondary" onClick={toggleTheme}>
        {t('nav.theme')}
      </Button>
      <div className="alerts-popover">
        <Button
          variant="secondary"
          onClick={() => setAlertsOpen((prev) => !prev)}
          aria-expanded={alertsOpen}
        >
          {t('nav.alerts')} <span className="bd rev">{pendingAlerts.length}</span>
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
            {pendingAlerts.map((item) => (
              <Link
                key={item.id}
                to="/staff/complaints"
                onClick={() => {
                  setGlobalSearch(item.id);
                  setAlertsOpen(false);
                }}
                style={{ color: 'var(--tx)', textDecoration: 'none', fontSize: 13 }}
              >
                <b>{item.id}</b> · {item.title}
              </Link>
            ))}
          </Card>
        )}
      </div>
      <Link to="/staff/profile" style={{ textDecoration: 'none' }}>
        <Avatar
          initials={staffProfile?.initials || 'ST'}
          name={staffProfile?.full_name || 'Staff Officer'}
        />
      </Link>
    </header>
  );
}
