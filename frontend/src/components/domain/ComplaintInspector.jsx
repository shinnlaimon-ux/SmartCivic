import { useState } from 'react';
import { useAuth } from '../../context/useAppContexts';
import { useTranslation } from '../../hooks/useTranslation';
import { AttachmentChip } from '../common/AttachmentChip';
import { Button } from '../common/Button';
import { Card } from '../common/Card';
import { FormField } from '../common/FormField';
import { StatusBadge } from '../common/StatusBadge';
import { ComplaintTimeline } from './ComplaintTimeline';

export function ComplaintInspector({ complaint, onUpdate }) {
  const { t } = useTranslation();
  const { staffOfficers } = useAuth();
  const [nextStatus, setNextStatus] = useState(
    complaint?.status === 'Submitted' ? 'Under Review' : complaint?.status || 'In Progress'
  );
  const [assignedOfficerId, setAssignedOfficerId] = useState(
    complaint?.staffId ? String(complaint.staffId) : ''
  );
  const [internalRemark, setInternalRemark] = useState(complaint?.internalRemark || '');
  const [publicResponse, setPublicResponse] = useState(complaint?.staffResponse || '');
  const [feedbackMsg, setFeedbackMsg] = useState('');

  if (!complaint) {
    return (
      <Card>
        <p>{t('common.noResults')}</p>
      </Card>
    );
  }

  const handleAssignAndUpdate = () => {
    const officer = staffOfficers.find(
      (o) => String(o.staffId) === String(assignedOfficerId)
    );
    onUpdate(complaint.id, {
      status: nextStatus,
      staffId: officer ? officer.staffId : complaint.staffId,
      assignedOfficer: officer
        ? {
            staffId: officer.staffId,
            name: officer.officerName,
            shortName: officer.shortName,
            department: officer.department,
          }
        : complaint.assignedOfficer,
      internalRemark,
      staffResponse: publicResponse,
      timelineNote: officer ? `Assigned to ${officer.shortName}` : internalRemark,
    });
    setFeedbackMsg(`Updated ${complaint.id} to ${nextStatus}`);
  };

  const handleResolve = () => {
    onUpdate(complaint.id, {
      status: 'Resolved',
      internalRemark,
      staffResponse: publicResponse || 'Issue resolved by municipal ward team.',
      timelineNote: 'Marked resolved by staff',
    });
    setNextStatus('Resolved');
    setFeedbackMsg(`${complaint.id} marked as Resolved`);
  };

  const handleReject = () => {
    onUpdate(complaint.id, {
      status: 'Rejected',
      internalRemark,
      staffResponse:
        publicResponse || 'Complaint closed as outside ward jurisdiction.',
      timelineNote: internalRemark || 'Rejected with reason',
    });
    setNextStatus('Rejected');
    setFeedbackMsg(`${complaint.id} marked as Rejected`);
  };

  return (
    <Card>
      <div className="row">
        <h3>{complaint.id}</h3>
        <StatusBadge status={complaint.status} />
      </div>
      <p>
        {complaint.citizen?.shortName || complaint.citizen?.name} ·{' '}
        {complaint.citizen?.contact}
      </p>
      <p style={{ color: 'var(--tx)' }}>{complaint.description}</p>
      {complaint.linkedComplaints?.length > 0 && (
        <p style={{ fontSize: 13 }}>
          <b>{t('details.linkedReports')}:</b> {complaint.linkedComplaints.length}
        </p>
      )}
      {complaint.attachments?.length > 0 && (
        <div className="row" style={{ justifyContent: 'flex-start' }}>
          {complaint.attachments.map((att) => (
            <AttachmentChip key={att.name} name={att.name} size={att.size} />
          ))}
        </div>
      )}
      <ComplaintTimeline steps={complaint.timeline} />

      <FormField label={t('staff.assignedOfficer')} htmlFor="insp-officer">
        <select
          id="insp-officer"
          className="f"
          value={assignedOfficerId}
          onChange={(e) => setAssignedOfficerId(e.target.value)}
        >
          <option value="">{t('staff.unassigned')}</option>
          {staffOfficers.map((off) => (
            <option key={off.staffId} value={String(off.staffId)}>
              {off.officerName} ({off.shortName})
            </option>
          ))}
        </select>
      </FormField>

      <FormField label={t('staff.updateStatus')} htmlFor="insp-status">
        <select
          id="insp-status"
          className="f"
          value={nextStatus}
          onChange={(e) => setNextStatus(e.target.value)}
        >
          <option value="Submitted">Submitted</option>
          <option value="Under Review">Under Review</option>
          <option value="In Progress">In Progress</option>
          <option value="Overdue">Overdue</option>
          <option value="Resolved">Resolved</option>
        </select>
      </FormField>

      <FormField label={t('staff.internalRemark')} htmlFor="insp-internal">
        <textarea
          id="insp-internal"
          className="f"
          rows={2}
          value={internalRemark}
          onChange={(e) => setInternalRemark(e.target.value)}
        />
      </FormField>

      <FormField label={t('staff.publicResponse')} htmlFor="insp-public">
        <textarea
          id="insp-public"
          className="f"
          rows={2}
          value={publicResponse}
          onChange={(e) => setPublicResponse(e.target.value)}
        />
      </FormField>

      {feedbackMsg && (
        <div className="ok-msg" role="status">
          {feedbackMsg}
        </div>
      )}

      <Button onClick={handleAssignAndUpdate}>{t('staff.assignAndUpdate')}</Button>
      <Button variant="secondary" onClick={handleResolve}>
        {t('staff.markResolved')}
      </Button>
      <Button variant="danger" onClick={handleReject}>
        {t('staff.rejectWithReason')}
      </Button>
    </Card>
  );
}
