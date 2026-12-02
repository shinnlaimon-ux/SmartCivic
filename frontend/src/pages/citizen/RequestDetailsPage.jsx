import { useState } from 'react';
import { AttachmentChip } from '../../components/common/AttachmentChip';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ComplaintTimeline } from '../../components/domain/ComplaintTimeline';
import { useData } from '../../context/useAppContexts';
import { useTranslation } from '../../hooks/useTranslation';

export function RequestDetailsPage({ id }) {
  const { t } = useTranslation();
  const { complaints, addComplaintNote } = useData();
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [receiptMsg, setReceiptMsg] = useState('');

  const complaint = complaints.find((c) => c.id === id) || complaints[0];

  if (!complaint) {
    return (
      <Card>
        <h2>{t('details.notFound')}</h2>
        <Button to="/complaints">{t('nav.myComplaints')}</Button>
      </Card>
    );
  }

  const handleSaveNote = () => {
    if (!noteText.trim()) return;
    addComplaintNote(complaint.id, noteText.trim(), false);
    setNoteText('');
    setNoteOpen(false);
  };

  const handleReopen = () => {
    addComplaintNote(
      complaint.id,
      'Reopened by citizen for follow-up inspection',
      true
    );
    setReceiptMsg('Complaint reopened and queued for review.');
  };

  const handleDownloadReceipt = () => {
    const content = [
      `SmartCivic Grievance Receipt`,
      `Tracking ID: ${complaint.id}`,
      `Title: ${complaint.title}`,
      `Category: ${complaint.category}`,
      `Status: ${complaint.status}`,
      `Location: ${complaint.location}`,
      `Submitted: ${complaint.submittedLabel}`,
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
              {complaint.category} · Submitted {complaint.submittedLabel} ·{' '}
              {complaint.location}
            </p>
            <p style={{ color: 'var(--tx)' }}>{complaint.description}</p>
            <p style={{ fontSize: 13 }}>
              <b>{t('details.slaTarget')}:</b> {complaint.slaHours}h · Tier{' '}
              {complaint.officerTier}
              {complaint.linkedComplaints?.length > 0 &&
                ` · ${t('details.linkedReports')}: ${complaint.linkedComplaints.length}`}
            </p>
            {complaint.attachments?.length > 0 && (
              <div className="row" style={{ justifyContent: 'flex-start' }}>
                {complaint.attachments.map((att) => (
                  <AttachmentChip key={att.name} name={att.name} size={att.size} />
                ))}
              </div>
            )}
          </Card>

          <Card tinted>
            <h3>{t('details.staffResponse')}</h3>
            <p>{complaint.staffResponse}</p>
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
                  <Button onClick={handleSaveNote}>{t('common.saveChanges')}</Button>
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
              {complaint.assignedOfficer
                ? `${complaint.assignedOfficer.name} · ${complaint.assignedOfficer.department}`
                : t('staff.unassigned')}
            </p>
          </Card>
        </div>
      </div>
    </>
  );
}
