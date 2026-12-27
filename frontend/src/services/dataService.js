const API_BASE =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) ||
  'http://127.0.0.1:8000';

const TOKEN_KEY = 'sc-token';

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

async function apiRequest(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return null;
  }

  let data;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      (data && (data.detail || data.message)) ||
      `Request failed (${response.status})`;
    const err = new Error(
      typeof message === 'string' ? message : JSON.stringify(message)
    );
    err.status = response.status;
    throw err;
  }

  return data;
}

// ---------- Auth & Profile APIs ----------

export function registerAccount(payload) {
  return apiRequest('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function loginAccount(payload) {
  return apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function fetchCurrentUser() {
  return apiRequest('/api/auth/me');
}

export function updateProfileApi(payload) {
  return apiRequest('/api/auth/profile', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

// ---------- Public & Reference APIs ----------

export function fetchConfig() {
  return apiRequest('/api/config');
}

export function fetchFaqs() {
  return apiRequest('/api/faqs');
}

export function fetchAnnouncements() {
  return apiRequest('/api/announcements');
}

// ---------- Complaints APIs ----------

export function fetchComplaints(assignedOnly = false) {
  const qs = assignedOnly ? '?assigned_only=true' : '';
  return apiRequest(`/api/complaints${qs}`);
}

export function fetchComplaintById(trackingId) {
  return apiRequest(`/api/complaints/${encodeURIComponent(trackingId)}`);
}

export function createComplaintApi(payload) {
  return apiRequest('/api/complaints', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function addComplaintNoteApi(trackingId, payload) {
  return apiRequest(`/api/complaints/${encodeURIComponent(trackingId)}/notes`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateComplaintStaffApi(trackingId, payload) {
  return apiRequest(`/api/complaints/${encodeURIComponent(trackingId)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

// ---------- Staff Announcements & Dashboard APIs ----------

export function createAnnouncementApi(payload) {
  return apiRequest('/api/announcements', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateAnnouncementApi(id, payload) {
  return apiRequest(`/api/announcements/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteAnnouncementApi(id) {
  return apiRequest(`/api/announcements/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function fetchDashboardStats() {
  return apiRequest('/api/dashboard/stats');
}

// ---------- Chatbot API ----------

export function sendChatMessage(payload) {
  return apiRequest('/api/chat', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
