import { useState } from 'react';
import { useData } from '../../context/useAppContexts';
import { useTranslation } from '../../hooks/useTranslation';
import { Button } from '../common/Button';
import { Card } from '../common/Card';
import { FormField } from '../common/FormField';

export function AnnouncementForm({ editingItem, onSave, onCancelEdit }) {
  const { t } = useTranslation();
  const { config } = useData();
  const categories = (config?.announcementCategories || [
    'Water',
    'Roads',
    'Health',
    'Events',
    'Services',
  ]).filter((c) => c !== 'All');
  const audiences = config?.targetAudiences || [
    'All citizens',
    'Ward 12',
    'Staff only',
  ];

  const [title, setTitle] = useState(editingItem?.title || '');
  const [category, setCategory] = useState(editingItem?.category || categories[0]);
  const [summary, setSummary] = useState(editingItem?.summary || '');
  const [fullContent, setFullContent] = useState(editingItem?.full_content || '');
  const [publishedDate, setPublishedDate] = useState(
    editingItem?.published_date && editingItem.published_date !== '—'
      ? editingItem.published_date
      : ''
  );
  const [targetAudience, setTargetAudience] = useState(
    editingItem?.target_audience || audiences[0]
  );
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (status) => {
    if (!title.trim()) {
      setError('Please enter a title.');
      return;
    }
    if (!fullContent.trim()) {
      setError('Please enter full content.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      await onSave({
        id: editingItem?.id,
        title,
        category,
        summary,
        fullContent,
        publishedDate: publishedDate || undefined,
        targetAudience,
        status,
      });
      if (!editingItem) {
        setTitle('');
        setSummary('');
        setFullContent('');
        setPublishedDate('');
      }
    } catch (err) {
      setError(err.message || 'Failed to save announcement.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <div className="row">
        <h3>
          {editingItem ? t('staff.editAnnouncement') : t('staff.newAnnouncement')}
        </h3>
        {editingItem && (
          <Button variant="secondary" onClick={onCancelEdit}>
            {t('common.cancel')}
          </Button>
        )}
      </div>

      <FormField label={t('staff.titleRequired')} htmlFor="ann-title" error={error}>
        <input
          id="ann-title"
          className="f"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </FormField>

      <FormField label={t('complaints.categoryLabel')} htmlFor="ann-cat">
        <select
          id="ann-cat"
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

      <FormField label={t('staff.shortDescription')} htmlFor="ann-summary">
        <input
          id="ann-summary"
          className="f"
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
        />
      </FormField>

      <FormField label={t('staff.fullContent')} htmlFor="ann-content">
        <textarea
          id="ann-content"
          className="f"
          rows={4}
          value={fullContent}
          onChange={(e) => setFullContent(e.target.value)}
        />
      </FormField>

      <FormField label={t('staff.publicationDate')} htmlFor="ann-date">
        <input
          id="ann-date"
          className="f"
          placeholder="e.g. 12 Nov 2026"
          value={publishedDate}
          onChange={(e) => setPublishedDate(e.target.value)}
        />
      </FormField>

      <FormField label={t('staff.targetAudience')} htmlFor="ann-audience">
        <select
          id="ann-audience"
          className="f"
          value={targetAudience}
          onChange={(e) => setTargetAudience(e.target.value)}
        >
          {audiences.map((aud) => (
            <option key={aud} value={aud}>
              {aud}
            </option>
          ))}
        </select>
      </FormField>

      <div className="row">
        <Button
          variant="secondary"
          disabled={saving}
          onClick={() => handleSubmit('Draft')}
        >
          {t('staff.saveAsDraft')}
        </Button>
        <Button disabled={saving} onClick={() => handleSubmit('Published')}>
          {t('staff.publishNow')}
        </Button>
      </div>
    </Card>
  );
}
