import { useCallback, useEffect, useState } from 'react';
import {
  addComplaintNoteApi,
  createAnnouncementApi,
  createComplaintApi,
  deleteAnnouncementApi,
  fetchAnnouncements,
  fetchComplaints,
  fetchConfig,
  fetchCurrentUser,
  fetchDashboardStats,
  fetchFaqs,
  getStoredToken,
  loginAccount,
  registerAccount,
  setStoredToken,
  updateAnnouncementApi,
  updateComplaintStaffApi,
  updateProfileApi,
} from '../services/dataService';
import { AuthContext, DataContext, useData } from './useAppContexts';

export function DataProvider({ children }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [config, setConfig] = useState(null);
  const [faqFeedback, setFaqFeedback] = useState({});
  const [globalSearch, setGlobalSearch] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([fetchConfig(), fetchFaqs(), fetchAnnouncements()])
      .then(([cfg, faqList, annList]) => {
        if (!active) return;
        setConfig(cfg);
        setFaqs(faqList);
        setAnnouncements(annList);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err.message || 'Unable to connect to SmartCivic FastAPI backend.'
        );
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const refreshRoleData = useCallback(async (role) => {
    if (!role) {
      setComplaints([]);
      setAnalytics(null);
      const annList = await fetchAnnouncements();
      setAnnouncements(annList);
      return;
    }

    const tasks = [fetchComplaints(false), fetchAnnouncements()];
    if (role === 'staff') {
      tasks.push(fetchDashboardStats());
    }
    const results = await Promise.all(tasks);
    setComplaints(results[0] || []);
    setAnnouncements(results[1] || []);
    if (role === 'staff') {
      setAnalytics(results[2] || null);
    } else {
      setAnalytics(null);
    }
  }, []);

  const addComplaint = useCallback(async (payload) => {
    const created = await createComplaintApi({
      title: payload.title,
      category: payload.category,
      description: payload.description,
      ward_location: payload.location,
      priority: payload.priority || 'Medium',
    });
    setComplaints((prev) => [created, ...prev]);
    return created;
  }, []);

  const updateComplaint = useCallback(async (id, updates) => {
    const updated = await updateComplaintStaffApi(id, {
      ui_status: updates.status,
      staff_id: updates.staffId,
      priority: updates.priority,
      internal_remark: updates.internalRemark,
      staff_response: updates.staffResponse,
      timeline_note: updates.timelineNote,
    });
    setComplaints((prev) =>
      prev.map((item) => (item.id === id ? updated : item))
    );
    try {
      const stats = await fetchDashboardStats();
      setAnalytics(stats);
    } catch {
      // Ignore stats refresh failure
    }
    return updated;
  }, []);

  const addComplaintNote = useCallback(async (id, note, reopen = false) => {
    const updated = await addComplaintNoteApi(id, { note, reopen });
    setComplaints((prev) =>
      prev.map((item) => (item.id === id ? updated : item))
    );
    return updated;
  }, []);

  const createAnnouncement = useCallback(async (payload) => {
    const created = await createAnnouncementApi({
      title: payload.title,
      category: payload.category,
      status: payload.status,
      published_date: payload.publishedDate,
      summary: payload.summary,
      full_content: payload.fullContent,
      target_audience: payload.targetAudience,
    });
    setAnnouncements((prev) => [created, ...prev]);
    return created;
  }, []);

  const updateAnnouncement = useCallback(async (id, updates) => {
    const updated = await updateAnnouncementApi(id, {
      title: updates.title,
      category: updates.category,
      status: updates.status,
      published_date: updates.publishedDate,
      summary: updates.summary,
      full_content: updates.fullContent,
      target_audience: updates.targetAudience,
    });
    setAnnouncements((prev) =>
      prev.map((item) => (item.id === id ? updated : item))
    );
    return updated;
  }, []);

  const deleteAnnouncement = useCallback(async (id) => {
    await deleteAnnouncementApi(id);
    setAnnouncements((prev) => prev.filter((item) => item.id !== id));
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
        analytics,
        config,
        faqFeedback,
        globalSearch,
        setGlobalSearch,
        refreshRoleData,
        addComplaint,
        updateComplaint,
        addComplaintNote,
        createAnnouncement,
        updateAnnouncement,
        deleteAnnouncement,
        submitFaqFeedback,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function AuthProvider({ children }) {
  const { config, refreshRoleData } = useData();
  const [authLoading, setAuthLoading] = useState(() => Boolean(getStoredToken()));
  const [role, setRole] = useState(null);
  const [activeUser, setActiveUser] = useState(null);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      return;
    }

    let active = true;
    fetchCurrentUser()
      .then(async (res) => {
        if (!active) return;
        setRole(res.account_type);
        setActiveUser(res.user);
        await refreshRoleData(res.account_type);
      })
      .catch(() => {
        if (!active) return;
        setStoredToken(null);
        setRole(null);
        setActiveUser(null);
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshRoleData]);

  const login = useCallback(
    async ({ username, password, accountType }) => {
      const res = await loginAccount({
        username,
        password,
        account_type: accountType,
      });
      setStoredToken(res.access_token);
      setRole(res.account_type);
      setActiveUser(res.user);
      await refreshRoleData(res.account_type);
      return res;
    },
    [refreshRoleData]
  );

  const register = useCallback(
    async (payload) => {
      const res = await registerAccount(payload);
      setStoredToken(res.access_token);
      setRole(res.account_type);
      setActiveUser(res.user);
      await refreshRoleData(res.account_type);
      return res;
    },
    [refreshRoleData]
  );

  const logout = useCallback(async () => {
    setStoredToken(null);
    setRole(null);
    setActiveUser(null);
    await refreshRoleData(null);
  }, [refreshRoleData]);

  const updateProfile = useCallback(async (_targetRole, updates) => {
    const res = await updateProfileApi(updates);
    setActiveUser(res.user);
    return res.user;
  }, []);

  const isAuthenticated = Boolean(role && activeUser);

  return (
    <AuthContext.Provider
      value={{
        authLoading,
        role,
        isAuthenticated,
        activeUser,
        citizenProfile: role === 'citizen' ? activeUser : null,
        staffProfile: role === 'staff' ? activeUser : null,
        staffOfficers: config?.staffOfficers || [],
        login,
        register,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
