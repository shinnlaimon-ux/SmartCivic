import { useState } from 'react';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { FormField } from '../components/common/FormField';
import { StatusBadge } from '../components/common/StatusBadge';
import { LanguageSelector } from '../components/navigation/LanguageSelector';
import { useAuth, useData, useTheme } from '../context/useAppContexts';
import { useTranslation } from '../hooks/useTranslation';
import { Link, NavLink } from '../routes/router';
import { useNavigate } from '../routes/routerHooks';

export function RegisterAccountPage() {
  const { t } = useTranslation();
  const { isDark, toggleTheme } = useTheme();
  const { register } = useAuth();
  const { config } = useData();
  const navigate = useNavigate();

  const categories = config?.serviceCategories || [];
  const languages = config?.languages || [
    { code: 'en', dbCode: 'EN', label: 'English' },
    { code: 'hi', dbCode: 'HI', label: 'हिन्दी' },
    { code: 'pa', dbCode: 'PA', label: 'ਪੰਜਾਬੀ' },
  ];

  const [accountType, setAccountType] = useState('citizen');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState('EN');
  const [wardLocation, setWardLocation] = useState('');
  const [categoryId, setCategoryId] = useState(
    categories[0]?.categoryId ? String(categories[0].categoryId) : '1'
  );
  const [designation, setDesignation] = useState('Ward Officer');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        account_type: accountType,
        full_name: fullName,
        username,
        password,
        phone_number: phoneNumber,
        email: email || null,
        preferred_language: preferredLanguage,
        ward_location: wardLocation || null,
        category_id: accountType === 'staff' ? Number(categoryId) : null,
        designation: accountType === 'staff' ? designation : null,
      });
      navigate(accountType === 'staff' ? '/staff' : '/');
    } catch (err) {
      setErrorMsg(err.message || 'Unable to register account.');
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
          <h1>Create an Account</h1>
          <p>
            Register as a Citizen to submit complaints or as a Staff Officer to
            manage department queues.
          </p>
        </div>

        <div className="cols">
          <Card>
            <div>
              <label style={{ marginBottom: 8 }}>{t('login.selectUserType')}</label>
              <div className="row" style={{ gap: 10, marginBottom: 10 }}>
                <button
                  type="button"
                  className={`chip ${accountType === 'citizen' ? 'on' : ''}`}
                  style={{
                    flex: 1,
                    justifyContent: 'center',
                    fontWeight: 700,
                    minHeight: 44,
                  }}
                  onClick={() => setAccountType('citizen')}
                >
                  {t('login.citizen')}
                </button>
                <button
                  type="button"
                  className={`chip ${accountType === 'staff' ? 'on' : ''}`}
                  style={{
                    flex: 1,
                    justifyContent: 'center',
                    fontWeight: 700,
                    minHeight: 44,
                  }}
                  onClick={() => setAccountType('staff')}
                >
                  {t('login.staffOfficer')}
                </button>
              </div>
              <StatusBadge
                status={accountType === 'staff' ? 'Under Review' : 'In Progress'}
                label={
                  accountType === 'staff'
                    ? t('login.staffPortalBadge')
                    : t('login.citizenPortal')
                }
              />
            </div>

            <form
              onSubmit={handleSubmit}
              style={{ display: 'grid', gap: 14, margin: 0 }}
            >
              <div className="g2">
                <FormField label="Full Name *" htmlFor="reg-acc-name">
                  <input
                    id="reg-acc-name"
                    className="f"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </FormField>

                <FormField label="Username *" htmlFor="reg-acc-user">
                  <input
                    id="reg-acc-user"
                    className="f"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </FormField>

                <FormField label="Phone Number *" htmlFor="reg-acc-phone">
                  <input
                    id="reg-acc-phone"
                    className="f"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    required
                  />
                </FormField>

                <FormField label="Email Address" htmlFor="reg-acc-email">
                  <input
                    id="reg-acc-email"
                    className="f"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required={accountType === 'staff'}
                  />
                </FormField>
              </div>

              <div className="g2">
                <FormField label="Password *" htmlFor="reg-acc-pass">
                  <input
                    id="reg-acc-pass"
                    className="f"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </FormField>

                <FormField
                  label={t('profile.preferredLanguage')}
                  htmlFor="reg-acc-lang"
                >
                  <select
                    id="reg-acc-lang"
                    className="f"
                    value={preferredLanguage}
                    onChange={(e) => setPreferredLanguage(e.target.value)}
                  >
                    {languages.map((lang) => (
                      <option
                        key={lang.code}
                        value={lang.dbCode || lang.code.toUpperCase()}
                      >
                        {lang.label}
                      </option>
                    ))}
                  </select>
                </FormField>
              </div>

              {accountType === 'citizen' ? (
                <FormField label="Ward / Location" htmlFor="reg-acc-ward">
                  <input
                    id="reg-acc-ward"
                    className="f"
                    placeholder="e.g. Model Town, Ward 12"
                    value={wardLocation}
                    onChange={(e) => setWardLocation(e.target.value)}
                  />
                </FormField>
              ) : (
                <div className="g2">
                  <FormField
                    label="Department / Service Category *"
                    htmlFor="reg-acc-cat"
                  >
                    <select
                      id="reg-acc-cat"
                      className="f"
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                    >
                      {categories.map((cat) => (
                        <option
                          key={cat.categoryId}
                          value={String(cat.categoryId)}
                        >
                          {cat.departmentName}
                        </option>
                      ))}
                    </select>
                  </FormField>

                  <FormField label="Designation" htmlFor="reg-acc-desig">
                    <input
                      id="reg-acc-desig"
                      className="f"
                      value={designation}
                      onChange={(e) => setDesignation(e.target.value)}
                    />
                  </FormField>
                </div>
              )}

              {errorMsg && (
                <span className="err" role="alert">
                  {errorMsg}
                </span>
              )}

              <Button type="submit" disabled={submitting} style={{ width: '100%' }}>
                {submitting ? 'Creating account...' : 'Create Account'}
              </Button>
            </form>

            <p style={{ textAlign: 'center', fontSize: 13 }}>
              Already have an account?{' '}
              <Link to="/login" style={{ color: 'var(--tx)', fontWeight: 700 }}>
                Sign In
              </Link>
            </p>
          </Card>

          <Card tinted>
            <h3>Account Roles</h3>
            <p style={{ fontSize: 13 }}>
              <b>Citizen:</b> Submit complaints, track your own submitted
              tickets, view FAQs, and read ward announcements.
            </p>
            <p style={{ fontSize: 13 }}>
              <b>Staff Officer:</b> Access the Staff Dashboard, inspect
              assigned complaints, update status or resolve/reject tickets, and
              manage ward announcements.
            </p>
          </Card>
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
