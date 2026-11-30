// mobile/lib/normalize.js — Adapter: Backend (snake_case SQLite) -> Mobile UI shape (camelCase)
// Backend mengirim full_name, requester_username, created_at, status "In Progress", dst.
// Layar mobile membaca name, authorUsername, createdAt, status "IN_PROGRESS".

export function normalizeUser(u) {
  if (!u) return u;
  return {
    ...u,
    name: u.name || u.full_name || u.username,
    role: u.role === "admin" ? "admin" : "user"
  };
}

const STATUS_TO_UI = {
  "open": "OPEN",
  "in progress": "IN_PROGRESS",
  "in_progress": "IN_PROGRESS",
  "resolved": "RESOLVED",
  "closed": "CLOSED"
};

const STATUS_TO_API = {
  OPEN: "Open",
  IN_PROGRESS: "In Progress",
  RESOLVED: "Resolved",
  CLOSED: "Closed"
};

export function toApiStatus(uiStatus) {
  return STATUS_TO_API[uiStatus] || uiStatus;
}

export function normalizeTicket(t) {
  if (!t) return t;
  const rawStatus = String(t.status || "").toLowerCase();
  return {
    ...t,
    id: String(t.id),
    status: STATUS_TO_UI[rawStatus] || String(t.status || "").toUpperCase(),
    priority: String(t.priority || "").toUpperCase(),
    authorUsername: t.authorUsername || t.requester_username,
    authorName: t.authorName || t.requester_name,
    createdAt: t.createdAt || t.created_at,
    resolvedAt: t.resolvedAt || t.resolved_at,
    estimatedSla: t.estimatedSla || t.estimated_sla,
    assignedTo: t.assignedTo || t.assigned_name,
    assignedRole: t.assignedRole || t.assigned_role,
    feedbackText: t.feedbackText ?? t.feedback_text
  };
}
