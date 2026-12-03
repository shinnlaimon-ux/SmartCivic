import { useEffect, useState } from 'react';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ComplaintTimeline } from '../../components/domain/ComplaintTimeline';
import { useData } from '../../context/useAppContexts';
import { useTranslation } from '../../hooks/useTranslation';
import { fetchComplaintById } from '../../services/dataService';

export function RequestDetailsPage({ id }) {
  const { t } = useTranslation();
  const { complaints, addComplaintNote } = useData();
  const [fetched, setFetched] = useState(null);
  const [fetchError, setFetchError] = useState('');
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [receiptMsg, setReceiptMsg] = useState('');

  const fromContext = complaints.find((c) => c.id === id);

  useEffect(() => {
    if (!id) return;
    let active = true;
    fetchComplaintById(id)
      .then((data) => {
        if (active) {
          setFetched(data);
          setFetchError('');
        }
      })
      .catch((err) => {
        if (active && !fromContext) {
          setFetchError(err.message || t('details.notFound'));
        }
      });
    return () => {
      active = false;
    };
  }, [id, fromContext, t]);

  const complaint = fromContext || fetched;

  if (!complaint) {
    return (
      <Card>
        <h2>{fetchError || t('details.notFound')}</h2>
        <Button to="/complaints">{t('nav.myComplaints')}</Button>
      </Card>
    );
  }

  const handleSaveNote = async () => {
    if (!noteText.trim()) return;
    await addComplaintNote(complaint.id, noteText.trim(), false);
    setNoteText('');
    setNoteOpen(false);
  };

  const handleReopen = async () => {
    await addComplaintNote(
      complaint.id,
      'Reopened by citizen for follow-up inspection',
      true
    );
    setReceiptMsg('Complaint reopened and queued for review.');
  };

  const handleDownloadReceipt = () => {
    const content = [
      'SmartCivic Grievance Receipt',
      `Tracking ID: ${complaint.id}`,
      `Title: ${complaint.title}`,
      `Category: ${complaint.category}`,
      `Status: ${complaint.status}`,
      `Location: ${complaint.location}`,
      `Submitted: ${complaint.submitted_label}`,
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${complaint.id}-receipt.txt`;
    link.click();
    URL.revokeObjectURL(url);
    setReceiptMsg(`Downloaded receipt for ${complaint.id}.`);
  };

  return (
    <>
      <div className="row">
        <div>
          <p>{complaint.id}</p>
          <h1>{complaint.title}</h1>
        </div>
        <StatusBadge status={complaint.status} />
      </div>

      <div className="cols">
        <div style={{ display: 'grid', gap: 16 }}>
          <Card>
            <p>
              {complaint.category} · Submitted {complaint.submitted_label} ·{' '}
              {complaint.location}
            </p>
            <p style={{ color: 'var(--tx)' }}>{complaint.description}</p>
            <p style={{ fontSize: 13 }}>
              <b>{t('details.slaTarget')}:</b> {complaint.sla_hours}h · Tier{' '}
              {complaint.officer_tier}
              {complaint.linked_complaints_count > 0 &&
                ` · ${t('details.linkedReports')}: ${complaint.linked_complaints_count}`}
            </p>
          </Card>

          <Card tinted>
            <h3>{t('details.staffResponse')}</h3>
            <p>{complaint.staff_response}</p>
            {noteOpen && (
              <div style={{ display: 'grid', gap: 8 }}>
                <textarea
                  className="f"
                  rows={2}
                  placeholder="Provide additional details..."
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                />
                <div className="row" style={{ justifyContent: 'flex-start' }}>
                  <Button onClick={handleSaveNote}>
                    {t('common.saveChanges')}
                  </Button>
                  <Button variant="secondary" onClick={() => setNoteOpen(false)}>
                    {t('common.cancel')}
                  </Button>
                </div>
              </div>
            )}
            {receiptMsg && (
              <div className="ok-msg" role="status">
                {receiptMsg}
              </div>
            )}
            <div className="row" style={{ justifyContent: 'flex-start' }}>
              <Button
                variant="secondary"
                onClick={() => setNoteOpen((prev) => !prev)}
              >
                {t('details.addInformation')}
              </Button>
              <Button variant="secondary" onClick={handleReopen}>
                {t('details.reopen')}
              </Button>
              <Button onClick={handleDownloadReceipt}>
                {t('details.downloadReceipt')}
              </Button>
            </div>
          </Card>
        </div>

        <div style={{ display: 'grid', gap: 16, alignContent: 'start' }}>
          <Card>
            <h3>{t('details.progress')}</h3>
            <ComplaintTimeline steps={complaint.timeline} />
          </Card>

          <Card tinted>
            <h3>{t('details.assignedOfficer')}</h3>
            <p>
              {complaint.assigned_officer
                ? `${complaint.assigned_officer.name} · ${complaint.assigned_officer.department}`
                : t('staff.unassigned')}
            </p>
          </Card>
        </div>
      </div>
    </>
  );
}
