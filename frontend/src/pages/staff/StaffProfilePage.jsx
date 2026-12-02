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

  const [fullName, setFullName] = useState(staffProfile?.fullName || '');
  const [staffId, setStaffId] = useState(staffProfile?.staffId || '');
  const [department, setDepartment] = useState(staffProfile?.department || '');
  const [designation, setDesignation] = useState(
    staffProfile?.designation || ''
  );
  const [email, setEmail] = useState(staffProfile?.email || '');
  const [phone, setPhone] = useState(staffProfile?.phone || '');
  const [savedMsg, setSavedMsg] = useState('');

  const handleSave = () => {
    const firstName = fullName.trim().split(' ')[0] || staffProfile?.firstName;
    updateProfile('staff', {
      fullName,
      firstName,
      staffId,
      department,
      designation,
      email,
      phone,
    });
    setSavedMsg(t('profile.savedSuccess'));
  };

  const handleReset = () => {
    setFullName(staffProfile?.fullName || '');
    setStaffId(staffProfile?.staffId || '');
    setDepartment(staffProfile?.department || '');
    setDesignation(staffProfile?.designation || '');
    setEmail(staffProfile?.email || '');
    setPhone(staffProfile?.phone || '');
    setSavedMsg('');
  };

  return (
    <>
      <h1>{t('profile.heading')}</h1>

      <div className="cols">
        <Card>
          <div className="row" style={{ justifyContent: 'flex-start' }}>
            <Avatar
              size="lg"
              initials={staffProfile?.initials || 'RK'}
              name={fullName || 'Ravinder Kaur'}
            />
            <Button variant="secondary">{t('common.changePhoto')}</Button>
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
                value={staffId}
                onChange={(e) => setStaffId(e.target.value)}
              />
            </FormField>

            <FormField label={t('profile.department')} htmlFor="sp-dept">
              <input
                id="sp-dept"
                className="f"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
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
          newComplaintAlerts={staffProfile?.newComplaintAlerts}
          securityNote={staffProfile?.lastLoginNote}
          onTogglePreference={(patch) => updateProfile('staff', patch)}
          onLogout={logout}
        />
      </div>
    </>
  );
}
