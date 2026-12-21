export const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/+$/, "");

const TOKEN_KEY = "gemilang_auth_token";
const USER_KEY = "gemilang_auth_user";

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveSession(token, user) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage errors
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  } catch {
    // Ignore storage errors
  }
}

async function request(path, { method = "GET", body, signal } = {}) {
  const token = getStoredToken();
  const headers = {};
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const url = path.startsWith("http")
    ? path
    : `${API_URL}${path.startsWith("/") ? path : `/${path}`}`;

  let response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    if (err.name === "AbortError") throw err;
    const networkError = new Error(
      "Tidak dapat terhubung ke server. Pastikan backend sedang berjalan."
    );
    networkError.isNetworkError = true;
    throw networkError;
  }

  const text = await response.text();
  let json;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }

  if (!response.ok) {
    const rawMessage = json?.message;
    const message = Array.isArray(rawMessage)
      ? rawMessage.join(". ")
      : rawMessage || `Permintaan gagal (HTTP ${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    error.payload = json;
    throw error;
  }

  return json;
}

// Health
export function fetchHealth(signal) {
  return request("/health", { signal });
}

// Auth
export async function registerAccount(payload) {
  const data = await request("/auth/register", { method: "POST", body: payload });
  if (data?.accessToken && data?.user) {
    saveSession(data.accessToken, data.user);
  }
  return data;
}

export async function loginAccount(email, password) {
  const data = await request("/auth/login", {
    method: "POST",
    body: { email, password },
  });
  if (data?.accessToken && data?.user) {
    saveSession(data.accessToken, data.user);
  }
  return data;
}

export async function fetchMe(signal) {
  const user = await request("/auth/me", { signal });
  if (user) {
    saveSession(getStoredToken(), user);
  }
  return user;
}

export async function updateMe(payload) {
  const user = await request("/auth/me", { method: "PATCH", body: payload });
  if (user) {
    saveSession(getStoredToken(), user);
  }
  return user;
}

export function fetchWorkspaceUsers(signal) {
  return request("/auth/users", { signal });
}

// Projects
export function fetchProjects(params = {}, signal) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "" && v !== "ALL") {
      qs.set(k, String(v));
    }
  });
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  return request(`/projects${suffix}`, { signal });
}

export function fetchProjectStats(signal) {
  return request("/projects/stats", { signal });
}

export function fetchProjectById(id, signal) {
  return request(`/projects/${id}`, { signal });
}

export function createProject(payload) {
  return request("/projects", { method: "POST", body: payload });
}

export function updateProject(id, payload) {
  return request(`/projects/${id}`, { method: "PATCH", body: payload });
}

export function deleteProject(id) {
  return request(`/projects/${id}`, { method: "DELETE" });
}

// Tasks
export function fetchTasks(params = {}, signal) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "" && v !== "ALL") {
      qs.set(k, String(v));
    }
  });
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  return request(`/tasks${suffix}`, { signal });
}

export function fetchProjectTasks(projectId, params = {}, signal) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "" && v !== "ALL") {
      qs.set(k, String(v));
    }
  });
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  return request(`/projects/${projectId}/tasks${suffix}`, { signal });
}

export function createTask(projectId, payload) {
  return request(`/projects/${projectId}/tasks`, {
    method: "POST",
    body: payload,
  });
}

export function bulkCreateTasks(projectId, tasks) {
  return request(`/projects/${projectId}/tasks/bulk`, {
    method: "POST",
    body: { tasks },
  });
}

export function updateTask(taskId, payload) {
  return request(`/tasks/${taskId}`, { method: "PATCH", body: payload });
}

export function deleteTask(taskId) {
  return request(`/tasks/${taskId}`, { method: "DELETE" });
}

// Activities
export function fetchActivities(params = {}, signal) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") {
      qs.set(k, String(v));
    }
  });
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  return request(`/activities${suffix}`, { signal });
}

// AI Assistant
export function generateAiTasks(payload) {
  return request("/ai/generate-tasks", { method: "POST", body: payload });
}

export function fetchAiProjectSummary(projectId) {
  return request("/ai/project-summary", {
    method: "POST",
    body: { projectId },
  });
}
