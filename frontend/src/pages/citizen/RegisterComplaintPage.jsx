import { useState } from 'react';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { ConfirmBox } from '../../components/common/ConfirmBox';
import { FileDropzone } from '../../components/common/FileDropzone';
import { FormField } from '../../components/common/FormField';
import { useAuth, useData } from '../../context/useAppContexts';
import { useTranslation } from '../../hooks/useTranslation';

export function RegisterComplaintPage() {
  const { t } = useTranslation();
  const { config, addComplaint } = useData();
  const { citizenProfile } = useAuth();

  const categories = (config?.serviceCategories || []).map((c) => c.categoryName);
  const languages = config?.languages || [
    { code: 'en', label: 'English' },
    { code: 'hi', label: 'हिन्दी' },
    { code: 'pa', label: 'ਪੰਜਾਬੀ' },
  ];

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(
    categories[0] || 'Roads and Infrastructure'
  );
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [preferredLang, setPreferredLang] = useState(
    citizenProfile?.preferredLanguage || 'en'
  );
  const [contact, setContact] = useState(citizenProfile?.phone || '+91 98xxx xxxxx');
  const [attachments, setAttachments] = useState([
    { name: 'light.jpg', size: '1.2 MB' },
    { name: 'bill.pdf', size: '340 KB' },
  ]);
  const [errors, setErrors] = useState({});
  const [showConfirm, setShowConfirm] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState(null);
  const [draftSaved, setDraftSaved] = useState(false);

  const validate = () => {
    const next = {};
    if (!title.trim()) next.title = t('register.titleError');
    if (!description.trim()) next.description = t('register.descriptionError');
    if (!location.trim()) next.location = t('register.locationError');
    if (!contact.trim()) next.contact = t('register.contactError');
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleRequestSubmit = () => {
    setDraftSaved(false);
    if (validate()) {
      setShowConfirm(true);
    }
  };

  const handleConfirmSubmit = () => {
    const created = addComplaint({
      title,
      category,
      description,
      location,
      preferredLang,
      contact,
      attachments,
    });
    setSubmittedRecord(created);
    setShowConfirm(false);
    setTitle('');
    setDescription('');
    setLocation('');
    setAttachments([]);
  };

  return (
    <>
      <div>
        <h1>{t('register.heading')}</h1>
        <p>{t('register.subtitle')}</p>
      </div>

      <div className="cols">
        <Card>
          <FormField
            label={t('register.titleLabel')}
            htmlFor="reg-title"
            error={errors.title}
          >
            <input
              id="reg-title"
              className="f"
              value={title}
              placeholder={t('register.titlePlaceholder')}
              onChange={(e) => setTitle(e.target.value)}
            />
          </FormField>

          <FormField label={t('register.categoryLabel')} htmlFor="reg-cat">
            <select
              id="reg-cat"
              className="f"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </FormField>

          <FormField
            label={t('register.descriptionLabel')}
            htmlFor="reg-desc"
            error={errors.description}
            maxLength={500}
            currentLength={description.length}
          >
            <textarea
              id="reg-desc"
              className="f"
              rows={4}
              maxLength={500}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </FormField>

          <FormField
            label={t('register.locationLabel')}
            htmlFor="reg-loc"
            error={errors.location}
          >
            <input
              id="reg-loc"
              className="f"
              aria-invalid={Boolean(errors.location)}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </FormField>

          <FileDropzone
            title={t('register.uploadTitle')}
            hint={t('register.uploadHint')}
            files={attachments}
            onAddFiles={(added) => setAttachments((prev) => [...prev, ...added])}
            onRemoveFile={(name) =>
              setAttachments((prev) => prev.filter((f) => f.name !== name))
            }
          />

          <div className="g2">
            <FormField
              label={t('register.preferredLanguage')}
              htmlFor="reg-lang"
            >
              <select
                id="reg-lang"
                className="f"
                value={preferredLang}
                onChange={(e) => setPreferredLang(e.target.value)}
              >
                {languages.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField
              label={t('register.phoneOrEmail')}
              htmlFor="reg-contact"
              error={errors.contact}
            >
              <input
                id="reg-contact"
                className="f"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
              />
            </FormField>
          </div>

          {draftSaved && (
            <div className="ok-msg" role="status">
              {t('register.draftSaved')}
            </div>
          )}

          <div className="row">
            <Button
              variant="secondary"
              onClick={() => {
                setDraftSaved(true);
              }}
            >
              {t('common.saveDraft')}
            </Button>
            <Button onClick={handleRequestSubmit}>
              {t('common.submitComplaint')}
            </Button>
          </div>
        </Card>

        <div style={{ display: 'grid', gap: 16, alignContent: 'start' }}>
          {showConfirm && (
            <ConfirmBox
              title={t('register.confirmTitle')}
              message={t('register.confirmBody')}
              cancelLabel={t('register.goBack')}
              confirmLabel={t('register.yesSubmit')}
              onCancel={() => setShowConfirm(false)}
              onConfirm={handleConfirmSubmit}
            />
          )}

          {submittedRecord && (
            <Card role="status">
              <h3>{t('register.submittedTitle')}</h3>
              <span className="n">{submittedRecord.id}</span>
              <p>{t('register.submittedHint')}</p>
              <Button to={`/complaints/${submittedRecord.id}`}>
                {t('register.trackThis')}
              </Button>
            </Card>
          )}

          {!showConfirm && !submittedRecord && (
            <Card tinted>
              <h3>{t('register.confirmTitle')}</h3>
              <p>{t('register.confirmBody')}</p>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
