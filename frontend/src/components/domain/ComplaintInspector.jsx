import { useState } from 'react';
import { useAuth } from '../../context/useAppContexts';
import { useTranslation } from '../../hooks/useTranslation';
import { Button } from '../common/Button';
import { Card } from '../common/Card';
import { FormField } from '../common/FormField';
import { StatusBadge } from '../common/StatusBadge';
import { ComplaintTimeline } from './ComplaintTimeline';

export function ComplaintInspector({ complaint, onUpdate }) {
  const { t } = useTranslation();
  const { staffOfficers } = useAuth();
  const [nextStatus, setNextStatus] = useState(
    complaint?.status === 'Submitted'
      ? 'Under Review'
      : complaint?.status || 'In Progress'
  );
  const [assignedOfficerId, setAssignedOfficerId] = useState(
    complaint?.staff_id ? String(complaint.staff_id) : ''
  );
  const [internalRemark, setInternalRemark] = useState(
    complaint?.internal_remark || ''
  );
  const [publicResponse, setPublicResponse] = useState(
    complaint?.staff_response || ''
  );
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [saving, setSaving] = useState(false);

  if (!complaint) {
    return (
      <Card>
        <p>{t('common.noResults')}</p>
      </Card>
    );
  }

  const runUpdate = async (patch, successText) => {
    setSaving(true);
    setErrorMsg('');
    setFeedbackMsg('');
    try {
      await onUpdate(complaint.id, patch);
      setFeedbackMsg(successText);
    } catch (err) {
      setErrorMsg(err.message || 'Update failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleAssignAndUpdate = () => {
    const officer = staffOfficers.find(
      (o) => String(o.staffId) === String(assignedOfficerId)
    );
    runUpdate(
      {
        status: nextStatus,
        staffId: assignedOfficerId ? Number(assignedOfficerId) : 0,
        internalRemark,
        staffResponse: publicResponse,
        timelineNote: officer
          ? `Assigned to ${officer.shortName}`
          : internalRemark || `Status set to ${nextStatus}`,
      },
      `Updated ${complaint.id} to ${nextStatus}`
    );
  };

  const handleResolve = () => {
    setNextStatus('Resolved');
    runUpdate(
      {
        status: 'Resolved',
        staffId: assignedOfficerId ? Number(assignedOfficerId) : undefined,
        internalRemark,
        staffResponse:
          publicResponse || 'Issue resolved by municipal ward team.',
        timelineNote: 'Marked resolved by staff',
      },
      `${complaint.id} marked as Resolved`
    );
  };

  const handleReject = () => {
    setNextStatus('Rejected');
    runUpdate(
      {
        status: 'Rejected',
        staffId: assignedOfficerId ? Number(assignedOfficerId) : undefined,
        internalRemark,
        staffResponse:
          publicResponse || 'Complaint closed as outside ward jurisdiction.',
        timelineNote: internalRemark || 'Rejected with reason',
      },
      `${complaint.id} marked as Rejected`
    );
  };

  return (
    <Card>
      <div className="row">
        <h3>{complaint.id}</h3>
        <StatusBadge status={complaint.status} />
      </div>
      <p>
        {complaint.citizen?.short_name || complaint.citizen?.name} ·{' '}
        {complaint.citizen?.contact}
      </p>
      <p style={{ color: 'var(--tx)' }}>{complaint.description}</p>
      {complaint.linked_complaints_count > 0 && (
        <p style={{ fontSize: 13 }}>
          <b>{t('details.linkedReports')}:</b>{' '}
          {complaint.linked_complaints_count}
        </p>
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

      {errorMsg && <span className="err">{errorMsg}</span>}
      {feedbackMsg && (
        <div className="ok-msg" role="status">
          {feedbackMsg}
        </div>
      )}

      <Button disabled={saving} onClick={handleAssignAndUpdate}>
        {t('staff.assignAndUpdate')}
      </Button>
      <Button variant="secondary" disabled={saving} onClick={handleResolve}>
        {t('staff.markResolved')}
      </Button>
      <Button variant="danger" disabled={saving} onClick={handleReject}>
        {t('staff.rejectWithReason')}
      </Button>
    </Card>
  );
}
