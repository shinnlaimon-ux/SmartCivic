import { useState } from 'react';
import { Avatar } from '../../components/common/Avatar';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { FormField } from '../../components/common/FormField';
import { ProfilePreferences } from '../../components/domain/ProfilePreferences';
import { useAuth, useData } from '../../context/useAppContexts';
import { useTranslation } from '../../hooks/useTranslation';

export function CitizenProfilePage() {
  const { t, setLanguage } = useTranslation();
  const { citizenProfile, updateProfile, logout } = useAuth();
  const { config } = useData();

  const [fullName, setFullName] = useState(citizenProfile?.full_name || '');
  const [email, setEmail] = useState(citizenProfile?.email || '');
  const [phone, setPhone] = useState(citizenProfile?.phone_number || '');
  const [preferredLanguage, setPreferredLanguage] = useState(
    citizenProfile?.preferred_language || 'en'
  );
  const [address, setAddress] = useState(citizenProfile?.ward_location || '');
  const [savedMsg, setSavedMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const languages = config?.languages || [
    { code: 'en', label: 'English' },
    { code: 'hi', label: 'हिन्दी' },
    { code: 'pa', label: 'ਪੰਜਾਬੀ' },
  ];

  const handleSave = async () => {
    setErrorMsg('');
    setSavedMsg('');
    try {
      await updateProfile('citizen', {
        full_name: fullName,
        email: email || null,
        phone_number: phone,
        preferred_language: preferredLanguage.toUpperCase(),
        ward_location: address,
      });
      setLanguage(preferredLanguage);
      setSavedMsg(t('profile.savedSuccess'));
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save profile.');
    }
  };

  const handleReset = () => {
    setFullName(citizenProfile?.full_name || '');
    setEmail(citizenProfile?.email || '');
    setPhone(citizenProfile?.phone_number || '');
    setPreferredLanguage(citizenProfile?.preferred_language || 'en');
    setAddress(citizenProfile?.ward_location || '');
    setSavedMsg('');
    setErrorMsg('');
  };

  return (
    <>
      <h1>{t('profile.heading')}</h1>

      <div className="cols">
        <Card>
          <div className="row" style={{ justifyContent: 'flex-start' }}>
            <Avatar
              size="lg"
              initials={citizenProfile?.initials || 'CS'}
              name={fullName || 'Citizen'}
            />
            <div>
              <h3>{citizenProfile?.full_name}</h3>
              <p>@{citizenProfile?.username}</p>
            </div>
          </div>

          <div className="g2">
            <FormField label={t('profile.fullName')} htmlFor="cp-name">
              <input
                id="cp-name"
                className="f"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </FormField>

            <FormField label={t('profile.emailAddress')} htmlFor="cp-email">
              <input
                id="cp-email"
                className="f"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </FormField>

            <FormField label={t('profile.phoneNumber')} htmlFor="cp-phone">
              <input
                id="cp-phone"
                className="f"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </FormField>

            <FormField
              label={t('profile.preferredLanguage')}
              htmlFor="cp-lang"
            >
              <select
                id="cp-lang"
                className="f"
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value)}
              >
                {languages.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <FormField label={t('profile.address')} htmlFor="cp-address">
            <input
              id="cp-address"
              className="f"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </FormField>

          {errorMsg && <span className="err">{errorMsg}</span>}
          {savedMsg && (
            <div className="ok-msg" role="status">
              {savedMsg}
            </div>
          )}

          <div className="row">
            <Button variant="secondary" onClick={handleReset}>
              {t('common.cancel')}
            </Button>
            <Button onClick={handleSave}>{t('common.saveChanges')}</Button>
          </div>
        </Card>

        <ProfilePreferences
          isStaff={false}
          emailUpdates={citizenProfile?.email_updates}
          smsUpdates={citizenProfile?.sms_updates}
          securityNote={`Registered citizen account: @${citizenProfile?.username || ''}`}
          onTogglePreference={(patch) =>
            updateProfile('citizen', {
              email_updates: patch.emailUpdates,
              sms_updates: patch.smsUpdates,
            })
          }
          onLogout={logout}
        />
      </div>
    </>
  );
}
