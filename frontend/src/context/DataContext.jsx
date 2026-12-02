import { useCallback, useEffect, useState } from 'react';
import { loadInitialData } from '../services/dataService';
import { DataContext } from './useAppContexts';

export function DataProvider({ children }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [users, setUsers] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [config, setConfig] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [faqFeedback, setFaqFeedback] = useState({});
  const [globalSearch, setGlobalSearch] = useState('');

  useEffect(() => {
    let active = true;
    loadInitialData()
      .then((data) => {
        if (!active) return;
        setComplaints(data.complaints);
        setAnnouncements(data.announcements);
        setFaqs(data.faqs);
        setUsers(data.users);
        setAnalytics(data.analytics);
        setConfig(data.config);
        setAuditLogs(data.auditLogs);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Unable to load SmartCivic data');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const addComplaint = useCallback(
    (payload) => {
      const nextNum = 419 + complaints.length;
      const trackingId = `SC-2026-00${nextNum}`;
      const categoryObj = (config?.serviceCategories || []).find(
        (c) => c.categoryName === payload.category
      );
      const nowIso = new Date().toISOString();
      const newRecord = {
        id: trackingId,
        trackingId,
        sessionId: `sess_${Date.now().toString(36)}`,
        categoryId: categoryObj?.categoryId ?? 10,
        category: payload.category,
        staffId: null,
        title: payload.title.trim(),
        description: payload.description.trim(),
        wardLocation: payload.location.trim(),
        location: payload.location.trim(),
        mediaUrl: payload.attachments?.[0]?.name || null,
        status: 'Submitted',
        dbStatus: 'Open',
        priority: 'Medium',
        officerTier: 1,
        slaHours: categoryObj?.slaHours ?? 72,
        submittedAt: nowIso,
        submittedLabel: 'Today',
        updatedAt: nowIso,
        updatedLabel: 'Today',
        citizen: {
          name: users?.citizen?.fullName || 'Gurpreet Singh',
          shortName: 'G. Singh',
          contact: payload.contact.trim(),
        },
        assignedOfficer: null,
        attachments: payload.attachments || [],
        linkedComplaints: [],
        internalRemark: '',
        staffResponse: 'Complaint received and queued for ward review.',
        timeline: [
          {
            stage: 'Submitted',
            timestamp: 'Just now',
            note: 'Registered by citizen via portal',
            completed: true,
          },
          {
            stage: 'Under Review',
            timestamp: 'Pending',
            note: '',
            completed: false,
          },
          {
            stage: 'Resolved',
            timestamp: 'Pending',
            note: '',
            completed: false,
          },
        ],
      };

      setComplaints((prev) => [newRecord, ...prev]);
      return newRecord;
    },
    [complaints.length, config, users]
  );

  const updateComplaint = useCallback((id, updates) => {
    const nowIso = new Date().toISOString();
    setComplaints((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextStatus = updates.status || item.status;
        const statusMeta = {
          Submitted: 'Open',
          'Under Review': 'Open',
          'In Progress': 'In Progress',
          Overdue: 'Overdue',
          Resolved: 'Resolved',
          Rejected: 'Resolved',
        };
        const nextTimeline = [...(item.timeline || [])];
        if (updates.timelineNote || updates.status) {
          nextTimeline.push({
            stage: nextStatus,
            timestamp: 'Just now',
            note: updates.timelineNote || updates.staffResponse || '',
            completed: true,
          });
        }
        return {
          ...item,
          ...updates,
          dbStatus: statusMeta[nextStatus] || item.dbStatus,
          updatedAt: nowIso,
          updatedLabel: 'Just now',
          timeline: nextTimeline,
        };
      })
    );
  }, []);

  const addComplaintNote = useCallback((id, note, reopen = false) => {
    const nowIso = new Date().toISOString();
    setComplaints((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextStatus = reopen ? 'Under Review' : item.status;
        return {
          ...item,
          status: nextStatus,
          dbStatus: reopen ? 'Open' : item.dbStatus,
          updatedAt: nowIso,
          updatedLabel: 'Just now',
          timeline: [
            ...(item.timeline || []),
            {
              stage: reopen ? 'Reopened by Citizen' : 'Citizen Information Added',
              timestamp: 'Just now',
              note,
              completed: true,
            },
          ],
        };
      })
    );
  }, []);

  const createAnnouncement = useCallback((payload) => {
    const id = `ANN-2026-${String(Date.now()).slice(-3)}`;
    const newItem = {
      id,
      title: payload.title.trim(),
      shortTitle: payload.title.trim().slice(0, 28),
      category: payload.category,
      status: payload.status,
      isFeatured: false,
      department: 'Ward Office',
      departmentShort: 'Ward Office',
      publishedDate:
        payload.status === 'Published'
          ? payload.publishedDate || 'Today'
          : '—',
      summary: payload.summary.trim() || payload.fullContent.slice(0, 90),
      fullContent: payload.fullContent.trim(),
      attachments: payload.attachments || [],
      targetAudience: payload.targetAudience || 'All citizens',
      relatedIds: [],
    };
    setAnnouncements((prev) => [newItem, ...prev]);
    return newItem;
  }, []);

  const updateAnnouncement = useCallback((id, updates) => {
    setAnnouncements((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  }, []);

  const deleteAnnouncement = useCallback((id) => {
    setAnnouncements((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const updateUserSection = useCallback((roleKey, updates) => {
    setUsers((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        [roleKey]: {
          ...prev[roleKey],
          ...updates,
        },
      };
    });
  }, []);

  const submitFaqFeedback = useCallback((faqId, isHelpful) => {
    setFaqFeedback((prev) => ({
      ...prev,
      [faqId]: isHelpful ? 'helpful' : 'not_helpful',
    }));
  }, []);

  return (
    <DataContext.Provider
      value={{
        loading,
        error,
        complaints,
        announcements,
        faqs,
        users,
        analytics,
        config,
        auditLogs,
        faqFeedback,
        globalSearch,
        setGlobalSearch,
        addComplaint,
        updateComplaint,
        addComplaintNote,
        createAnnouncement,
        updateAnnouncement,
        deleteAnnouncement,
        updateUserSection,
        submitFaqFeedback,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}
