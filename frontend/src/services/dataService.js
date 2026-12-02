import complaintsUrl from '../data/complaints.json?url';
import announcementsUrl from '../data/announcements.json?url';
import faqsUrl from '../data/faqs.json?url';
import usersUrl from '../data/users.json?url';
import analyticsUrl from '../data/analytics.json?url';
import configUrl from '../data/config.json?url';
import auditLogsUrl from '../data/auditLogs.json?url';

/**
 * Data source paths pointing to local JSON files in src/data/.
 * Replace these file paths with FastAPI backend routes (e.g. "/api/complaints")
 * when integrating the backend API.
 */
export const DATA_ROUTES = {
  complaints: complaintsUrl,
  announcements: announcementsUrl,
  faqs: faqsUrl,
  users: usersUrl,
  analytics: analyticsUrl,
  config: configUrl,
  auditLogs: auditLogsUrl,
};

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to load ${url} (${response.status})`);
  }
  return response.json();
}

export async function loadInitialData() {
  const [complaints, announcements, faqs, users, analytics, config, auditLogs] =
    await Promise.all([
      fetchJson(DATA_ROUTES.complaints),
      fetchJson(DATA_ROUTES.announcements),
      fetchJson(DATA_ROUTES.faqs),
      fetchJson(DATA_ROUTES.users),
      fetchJson(DATA_ROUTES.analytics),
      fetchJson(DATA_ROUTES.config),
      fetchJson(DATA_ROUTES.auditLogs),
    ]);

  return {
    complaints,
    announcements,
    faqs,
    users,
    analytics,
    config,
    auditLogs,
  };
}
