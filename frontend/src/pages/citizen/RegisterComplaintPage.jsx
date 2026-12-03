import { useState } from 'react';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { ConfirmBox } from '../../components/common/ConfirmBox';
import { FormField } from '../../components/common/FormField';
import { useAuth, useData } from '../../context/useAppContexts';
import { useTranslation } from '../../hooks/useTranslation';

export function RegisterComplaintPage() {
  const { t } = useTranslation();
  const { config, addComplaint } = useData();
  const { citizenProfile } = useAuth();

  const categories = (config?.serviceCategories || []).map((c) => c.categoryName);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(
    categories[0] || 'Water Supply'
  );
  const [priority, setPriority] = useState('Medium');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState(citizenProfile?.ward_location || '');
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState(null);

  const validate = () => {
    const next = {};
    if (!title.trim() || title.trim().length < 3) next.title = t('register.titleError');
    if (!description.trim() || description.trim().length < 5)
      next.description = t('register.descriptionError');
    if (!location.trim()) next.location = t('register.locationError');
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleRequestSubmit = () => {
    setSubmitError('');
    if (validate()) {
      setShowConfirm(true);
    }
  };

  const handleConfirmSubmit = async () => {
    setSubmitting(true);
    setSubmitError('');
    try {
      const created = await addComplaint({
        title,
        category,
        priority,
        description,
        location,
      });
      setSubmittedRecord(created);
      setShowConfirm(false);
      setTitle('');
      setDescription('');
    } catch (err) {
      setSubmitError(err.message || 'Failed to submit complaint.');
      setShowConfirm(false);
    } finally {
      setSubmitting(false);
    }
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

          <div className="g2">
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

            <FormField label={t('staff.priority')} htmlFor="reg-priority">
              <select
                id="reg-priority"
                className="f"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="High">{t('priority.High')}</option>
                <option value="Medium">{t('priority.Medium')}</option>
                <option value="Low">{t('priority.Low')}</option>
              </select>
            </FormField>
          </div>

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

          {submitError && <span className="err">{submitError}</span>}

          <div className="row" style={{ justifyContent: 'flex-end' }}>
            <Button disabled={submitting} onClick={handleRequestSubmit}>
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
