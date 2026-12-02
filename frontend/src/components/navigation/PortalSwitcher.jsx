import { useAuth } from '../../context/useAppContexts';
import { useTranslation } from '../../hooks/useTranslation';
import { Link } from '../../routes/router';
import { useLocation, useNavigate } from '../../routes/routerHooks';

export function PortalSwitcher() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { loginAs } = useAuth();
  const { t } = useTranslation();

  const isStaff = pathname.startsWith('/staff');
  const isLogin = pathname === '/login';

  const switchPortal = (target) => {
    if (target === 'staff') {
      loginAs('staff');
      navigate('/staff');
    } else if (target === 'login') {
      navigate('/login');
    } else {
      loginAs('citizen');
      navigate('/');
    }
  };

  return (
    <div className="jump" aria-label="Portal Switcher">
      <div className="jump-group">
        <span>{t('nav.brand')}</span>
        <button
          type="button"
          className={`jump-pill ${!isStaff && !isLogin ? 'on' : ''}`}
          onClick={() => switchPortal('citizen')}
        >
          {t('nav.portalCitizen')}
        </button>
        <button
          type="button"
          className={`jump-pill ${isStaff ? 'on' : ''}`}
          onClick={() => switchPortal('staff')}
        >
          {t('nav.portalStaff')}
        </button>
        <Link
          to="/login"
          className={`jump-pill ${isLogin ? 'on' : ''}`}
        >
          {t('nav.portalLogin')}
        </Link>
      </div>
      <div className="jump-group">
        <label
          htmlFor="quick-route-select"
          style={{ color: '#fff', margin: 0, fontSize: 12 }}
        >
          {t('nav.jumpToPage')}
        </label>
        <select
          id="quick-route-select"
          value={pathname}
          onChange={(e) => {
            const next = e.target.value;
            if (next.startsWith('/staff')) loginAs('staff');
            else if (next !== '/login') loginAs('citizen');
            navigate(next);
          }}
        >
          <option value="/">Citizen: Home</option>
          <option value="/register">Citizen: Register Complaint</option>
          <option value="/complaints">Citizen: My Complaints</option>
          <option value="/complaints/SC-2026-00412">Citizen: Request Details</option>
          <option value="/faq">Citizen: FAQ</option>
          <option value="/announcements">Citizen: Announcements</option>
          <option value="/profile">Citizen: Profile</option>
          <option value="/login">Portal Login</option>
          <option value="/staff">Staff: Dashboard</option>
          <option value="/staff/complaints">Staff: Complaints</option>
          <option value="/staff/announcements">Staff: Announcements</option>
          <option value="/staff/profile">Staff: Profile</option>
        </select>
      </div>
    </div>
  );
}
