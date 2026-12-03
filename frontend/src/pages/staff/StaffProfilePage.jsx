import { useState } from 'react';
import { Avatar } from '../../components/common/Avatar';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { FormField } from '../../components/common/FormField';
import { ProfilePreferences } from '../../components/domain/ProfilePreferences';
import { useAuth } from '../../context/useAppContexts';
import { useTranslation } from '../../hooks/useTranslation';

export function StaffProfilePage() {
  const { t } = useTranslation();
  const { staffProfile, updateProfile, logout } = useAuth();

  const [fullName, setFullName] = useState(staffProfile?.full_name || '');
  const [designation, setDesignation] = useState(
    staffProfile?.designation || ''
  );
  const [email, setEmail] = useState(staffProfile?.email || '');
  const [phone, setPhone] = useState(staffProfile?.phone_number || '');
  const [savedMsg, setSavedMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSave = async () => {
    setErrorMsg('');
    setSavedMsg('');
    try {
      await updateProfile('staff', {
        full_name: fullName,
        designation,
        email,
        phone_number: phone,
      });
      setSavedMsg(t('profile.savedSuccess'));
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save profile.');
    }
  };

  const handleReset = () => {
    setFullName(staffProfile?.full_name || '');
    setDesignation(staffProfile?.designation || '');
    setEmail(staffProfile?.email || '');
    setPhone(staffProfile?.phone_number || '');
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
              initials={staffProfile?.initials || 'ST'}
              name={fullName || 'Staff Officer'}
            />
            <div>
              <h3>{staffProfile?.full_name}</h3>
              <p>
                {staffProfile?.staff_code} · Tier {staffProfile?.tier_level}
              </p>
            </div>
          </div>

          <div className="g2">
            <FormField label={t('profile.fullName')} htmlFor="sp-name">
              <input
                id="sp-name"
                className="f"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </FormField>

            <FormField label={t('profile.staffId')} htmlFor="sp-id">
              <input
                id="sp-id"
                className="f"
                value={staffProfile?.staff_code || ''}
                disabled
              />
            </FormField>

            <FormField label={t('profile.department')} htmlFor="sp-dept">
              <input
                id="sp-dept"
                className="f"
                value={staffProfile?.department || ''}
                disabled
              />
            </FormField>

            <FormField label={t('profile.designation')} htmlFor="sp-desig">
              <input
                id="sp-desig"
                className="f"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
              />
            </FormField>

            <FormField label={t('profile.email')} htmlFor="sp-email">
              <input
                id="sp-email"
                className="f"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </FormField>

            <FormField label={t('profile.phoneNumber')} htmlFor="sp-phone">
              <input
                id="sp-phone"
                className="f"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </FormField>
          </div>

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
          isStaff
          newComplaintAlerts={staffProfile?.new_complaint_alerts}
          securityNote={`Signed in as @${staffProfile?.username || ''}`}
          onTogglePreference={(patch) =>
            updateProfile('staff', {
              new_complaint_alerts: patch.newComplaintAlerts,
            })
          }
          onLogout={logout}
        />
      </div>
    </>
  );
}
