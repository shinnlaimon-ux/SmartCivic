import { useState } from 'react';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { FormField } from '../components/common/FormField';
import { StatusBadge } from '../components/common/StatusBadge';
import { LanguageSelector } from '../components/navigation/LanguageSelector';
import { useAuth, useTheme } from '../context/useAppContexts';
import { useTranslation } from '../hooks/useTranslation';
import { Link, NavLink } from '../routes/router';
import { useNavigate } from '../routes/routerHooks';

export function LoginPage() {
  const { t } = useTranslation();
  const { isDark, toggleTheme } = useTheme();
  const { login } = useAuth();
  const navigate = useNavigate();

  const [roleTab, setRoleTab] = useState('citizen');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSelectRole = (nextRole) => {
    setRoleTab(nextRole);
    setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      await login({
        username: identifier,
        password,
        accountType: roleTab,
      });
      navigate(roleTab === 'staff' ? '/staff' : '/');
    } catch (err) {
      setErrorMsg(err.message || 'Invalid username or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={`pg ${isDark ? 'dark' : ''}`}>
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
                  style={{
                    flex: 1,
                    justifyContent: 'center',
                    fontWeight: 700,
                    minHeight: 44,
                  }}
                  onClick={() => handleSelectRole('citizen')}
                >
                  {t('login.citizen')}
                </button>
                <button
                  type="button"
                  className={`chip ${roleTab === 'staff' ? 'on' : ''}`}
                  style={{
                    flex: 1,
                    justifyContent: 'center',
                    fontWeight: 700,
                    minHeight: 44,
                  }}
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
                    ? 'Username, Staff ID, or Email *'
                    : 'Username, Phone, or Email *'
                }
                htmlFor="login-id"
              >
                <input
                  id="login-id"
                  className="f"
                  type="text"
                  placeholder={
                    roleTab === 'staff'
                      ? 'e.g. ravinder or r.kaur@ward.gov.in'
                      : 'e.g. gurpreet or gurpreet@example.com'
                  }
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                />
              </FormField>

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
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </FormField>

              {errorMsg && (
                <span className="err" role="alert">
                  {errorMsg}
                </span>
              )}

              <Button type="submit" disabled={submitting} style={{ width: '100%' }}>
                {submitting
                  ? 'Signing in...'
                  : roleTab === 'staff'
                    ? t('login.signInStaff')
                    : t('login.signInCitizen')}
              </Button>
            </form>

            <p style={{ textAlign: 'center', fontSize: 13 }}>
              Don&apos;t have an account?{' '}
              <Link to="/signup" style={{ color: 'var(--tx)', fontWeight: 700 }}>
                Register
              </Link>
            </p>
          </Card>

          <div style={{ display: 'grid', gap: 16, alignContent: 'start' }}>
            <Card tinted>
              <h3>New to SmartCivic?</h3>
              <p style={{ fontSize: 13 }}>
                Create a new Citizen or Staff account to submit complaints,
                track resolution progress, and view ward notices.
              </p>
              <Button variant="secondary" to="/signup">
                Create an Account
              </Button>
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
