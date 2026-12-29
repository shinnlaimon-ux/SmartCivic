import { useState } from 'react';
import { useTheme } from '../../context/useAppContexts';
import { useTranslation } from '../../hooks/useTranslation';
import { useNavigate } from '../../routes/routerHooks';
import { Button } from '../common/Button';
import { Card } from '../common/Card';
import { FormField } from '../common/FormField';
import { LanguageSelector } from '../navigation/LanguageSelector';

export function ProfilePreferences({
  isStaff = false,
  emailUpdates = true,
  smsUpdates = true,
  newComplaintAlerts = true,
  securityNote,
  onTogglePreference,
  onLogout,
}) {
  const { t } = useTranslation();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const [passwordMsg, setPasswordMsg] = useState('');

  const handleLogout = () => {
    onLogout?.();
    navigate('/login');
  };

  return (
    <div style={{ display: 'grid', gap: 16, alignContent: 'start' }}>
      <Card>
        <h3>{t('profile.preferences')}</h3>
        {isStaff ? (
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, margin: 0 }}>
            <input
              type="checkbox"
              checked={newComplaintAlerts}
              onChange={(e) =>
                onTogglePreference?.({ newComplaintAlerts: e.target.checked })
              }
            />
            {t('profile.newComplaintAlerts')}
          </label>
        ) : (
          <>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, margin: 0 }}>
              <input
                type="checkbox"
                checked={emailUpdates}
                onChange={(e) =>
                  onTogglePreference?.({ emailUpdates: e.target.checked })
                }
              />
              {t('profile.emailUpdates')}
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, margin: 0 }}>
              <input
                type="checkbox"
                checked={smsUpdates}
                onChange={(e) =>
                  onTogglePreference?.({ smsUpdates: e.target.checked })
                }
              />
              {t('profile.smsUpdates')}
            </label>
          </>
        )}

        {isStaff && (
          <FormField label={t('profile.language')} htmlFor="pref-lang">
            <LanguageSelector style={{ width: '100%' }} />
          </FormField>
        )}

        <FormField label={t('profile.theme')} htmlFor="pref-theme">
          <select
            id="pref-theme"
            className="f"
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
          >
            <option value="dark">{t('profile.dark')}</option>
            <option value="light">{t('profile.light')}</option>
            <option value="matcha">Matcha</option>
            <option value="lavendar">Lavendar</option>
            <option value="summer">Summer</option>
          </select>
        </FormField>
      </Card>

      <Card tinted>
        <h3>{t('profile.accountSecurity')}</h3>
        <p>{securityNote}</p>
        {passwordMsg && (
          <div className="ok-msg" role="status">
            {passwordMsg}
          </div>
        )}
        <Button
          variant="secondary"
          onClick={() =>
            setPasswordMsg('Password reset link dispatched to your registered email.')
          }
        >
          {t('common.changePassword')}
        </Button>
        <Button variant="danger" onClick={handleLogout}>
          {t('common.logout')}
        </Button>
      </Card>
    </div>
  );
}
