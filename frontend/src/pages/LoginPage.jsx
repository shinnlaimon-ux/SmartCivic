import { useState } from 'react';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { FormField } from '../components/common/FormField';
import { StatusBadge } from '../components/common/StatusBadge';
import { LanguageSelector } from '../components/navigation/LanguageSelector';
import { PortalSwitcher } from '../components/navigation/PortalSwitcher';
import { useAuth, useData, useTheme } from '../context/useAppContexts';
import { useTranslation } from '../hooks/useTranslation';
import { Link, NavLink } from '../routes/router';
import { useNavigate } from '../routes/routerHooks';

export function LoginPage() {
  const { t } = useTranslation();
  const { isDark, toggleTheme } = useTheme();
  const { loginAs, citizenProfile, staffProfile } = useAuth();
  const { config } = useData();
  const navigate = useNavigate();

  const [roleTab, setRoleTab] = useState('citizen');
  const [identifier, setIdentifier] = useState('gurpreet@example.com');
  const [department, setDepartment] = useState(
    config?.serviceCategories?.[0]?.departmentName ||
      'Public Works & Roads Department'
  );
  const [password, setPassword] = useState('password123');
  const [remember, setRemember] = useState(true);

  const departments = (config?.serviceCategories || []).map(
    (c) => c.departmentName
  );

  const handleSelectRole = (nextRole) => {
    setRoleTab(nextRole);
    if (nextRole === 'staff') {
      setIdentifier(staffProfile?.email || 'r.kaur@ward.gov.in');
    } else {
      setIdentifier(citizenProfile?.email || 'gurpreet@example.com');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    loginAs(roleTab);
    navigate(roleTab === 'staff' ? '/staff' : '/');
  };

  return (
    <div className={`pg ${isDark ? 'dark' : ''}`}>
      <PortalSwitcher />
      <header className="nav">
        <Link className="logo" to="/">
          {t('nav.brand')}
        </Link>
        <nav className="nl" aria-label="Main">
          <NavLink to="/" end>
            {t('nav.home')}
          </NavLink>
          <NavLink to="/faq">{t('nav.faq')}</NavLink>
          <NavLink to="/announcements">{t('nav.announcements')}</NavLink>
          <NavLink to="/login">{t('nav.login')}</NavLink>
        </nav>
        <span className="sp" />
        <LanguageSelector />
        <Button variant="secondary" onClick={toggleTheme}>
          {t('nav.theme')}
        </Button>
      </header>

      <main className="w" style={{ flex: 1 }}>
        <div>
          <h1>{t('login.heading')}</h1>
          <p>{t('login.subtitle')}</p>
        </div>

        <div className="cols">
          <Card>
            <div>
              <label style={{ marginBottom: 8 }}>{t('login.selectUserType')}</label>
              <div className="row" style={{ gap: 10, marginBottom: 10 }}>
                <button
                  type="button"
                  className={`chip ${roleTab === 'citizen' ? 'on' : ''}`}
                  style={{ flex: 1, justifyContent: 'center', fontWeight: 700, minHeight: 44 }}
                  onClick={() => handleSelectRole('citizen')}
                >
                  {t('login.citizen')}
                </button>
                <button
                  type="button"
                  className={`chip ${roleTab === 'staff' ? 'on' : ''}`}
                  style={{ flex: 1, justifyContent: 'center', fontWeight: 700, minHeight: 44 }}
                  onClick={() => handleSelectRole('staff')}
                >
                  {t('login.staffOfficer')}
                </button>
              </div>
              <StatusBadge
                status={roleTab === 'staff' ? 'Under Review' : 'In Progress'}
                label={
                  roleTab === 'staff'
                    ? t('login.staffPortalBadge')
                    : t('login.citizenPortal')
                }
              />
            </div>

            <form
              onSubmit={handleSubmit}
              style={{ display: 'grid', gap: 14, margin: 0 }}
            >
              <FormField
                label={
                  roleTab === 'staff'
                    ? t('login.staffIdentifier')
                    : t('login.citizenIdentifier')
                }
                htmlFor="login-id"
              >
                <input
                  id="login-id"
                  className="f"
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                />
              </FormField>

              {roleTab === 'staff' && (
                <FormField label={t('login.department')} htmlFor="login-dept">
                  <select
                    id="login-dept"
                    className="f"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                  >
                    {departments.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </FormField>
              )}

              <FormField
                label={
                  roleTab === 'staff'
                    ? t('login.staffPassword')
                    : t('login.password')
                }
                htmlFor="login-pass"
              >
                <input
                  id="login-pass"
                  className="f"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </FormField>

              <div className="row" style={{ justifyContent: 'space-between' }}>
                <label
                  style={{
                    fontWeight: 500,
                    fontSize: 14,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    margin: 0,
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                  />
                  {t('login.remember')}
                </label>
                <Link
                  to="/faq"
                  style={{
                    color: 'var(--tx)',
                    fontSize: 13,
                    fontWeight: 600,
                    textDecoration: 'none',
                  }}
                >
                  {t('login.forgotPassword')}
                </Link>
              </div>

              <Button type="submit" style={{ width: '100%' }}>
                {roleTab === 'staff'
                  ? t('login.signInStaff')
                  : t('login.signInCitizen')}
              </Button>

              <Button
                variant="secondary"
                style={{ width: '100%' }}
                onClick={() => {
                  loginAs(roleTab);
                  navigate(roleTab === 'staff' ? '/staff' : '/');
                }}
              >
                {roleTab === 'staff' ? t('login.signInSso') : t('login.signInOtp')}
              </Button>
            </form>
          </Card>

          <div style={{ display: 'grid', gap: 16, alignContent: 'start' }}>
            <Card tinted>
              <h3>{t('login.quickDemo')}</h3>
              <p style={{ fontSize: 13 }}>{t('login.quickDemoDesc')}</p>
              <div style={{ display: 'grid', gap: 10 }}>
                <div
                  style={{
                    padding: 12,
                    background: 'var(--sf)',
                    borderRadius: 10,
                    border: '1px solid var(--bd)',
                    display: 'grid',
                    gap: 6,
                  }}
                >
                  <div className="row">
                    <b>{citizenProfile?.fullName || 'Gurpreet Singh'}</b>
                    <StatusBadge status="In Progress" label={t('login.citizen')} />
                  </div>
                  <p style={{ fontSize: 12 }}>
                    {citizenProfile?.ward || 'Model Town Ward · Resident'}
                  </p>
                  <Button
                    variant="secondary"
                    style={{ minHeight: 36, fontSize: 13, width: '100%' }}
                    onClick={() => {
                      loginAs('citizen');
                      navigate('/');
                    }}
                  >
                    {t('login.enterCitizen')}
                  </Button>
                </div>

                <div
                  style={{
                    padding: 12,
                    background: 'var(--sf)',
                    borderRadius: 10,
                    border: '1px solid var(--bd)',
                    display: 'grid',
                    gap: 6,
                  }}
                >
                  <div className="row">
                    <b>{staffProfile?.fullName || 'Ravinder Kaur'}</b>
                    <StatusBadge
                      status="Under Review"
                      label={t('login.staffOfficer')}
                    />
                  </div>
                  <p style={{ fontSize: 12 }}>
                    {staffProfile?.department} · {staffProfile?.designation}
                  </p>
                  <Button
                    variant="secondary"
                    style={{ minHeight: 36, fontSize: 13, width: '100%' }}
                    onClick={() => {
                      loginAs('staff');
                      navigate('/staff');
                    }}
                  >
                    {t('login.enterStaff')}
                  </Button>
                </div>
              </div>
            </Card>

            <Card>
              <h3>{t('login.helpSupport')}</h3>
              <p style={{ fontSize: 13 }}>{t('login.helpDesc')}</p>
              <div style={{ display: 'grid', gap: 6, fontSize: 13, color: 'var(--tx)' }}>
                <div>
                  <b>Civic Helpline:</b> 1800-180-2121 (Toll-Free)
                </div>
                <div>
                  <b>Staff IT Desk:</b> Ext. 402 (Ward Office)
                </div>
                <div>
                  <b>Working Hours:</b> Mon–Sat, 9:00 AM – 5:00 PM
                </div>
              </div>
              <Link
                to="/faq"
                style={{
                  color: 'var(--tx)',
                  fontWeight: 600,
                  fontSize: 13,
                  textDecoration: 'none',
                }}
              >
                {t('home.viewFaqs')} &rarr;
              </Link>
            </Card>
          </div>
        </div>
      </main>

      <nav className="bn" aria-label="Mobile">
        <NavLink to="/" end>
          {t('nav.home')}
        </NavLink>
        <NavLink to="/faq">{t('nav.faq')}</NavLink>
        <NavLink to="/announcements">{t('nav.newsShort')}</NavLink>
        <NavLink to="/login">{t('nav.login')}</NavLink>
      </nav>
    </div>
  );
}
