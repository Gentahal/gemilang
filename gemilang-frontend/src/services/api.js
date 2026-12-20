export const API_URL = (
  import.meta.env.VITE_API_URL ?? "http://localhost:3000"
).replace(/\/+$/, "");

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || `${API_URL}/api/v1`
).replace(/\/+$/, "");

export const API_ROOT_URL = (
  import.meta.env.VITE_API_ROOT_URL || API_URL
).replace(/\/+$/, "");

export const SUPABASE_CONFIG = {
  url: import.meta.env.VITE_SUPABASE_URL || "https://xlsfuqhrwgkbtaqwfxvm.supabase.co",
  restUrl:
    import.meta.env.VITE_SUPABASE_REST_URL ||
    "https://xlsfuqhrwgkbtaqwfxvm.supabase.co/rest/v1/",
  anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || "",
  avatarBucket: import.meta.env.VITE_SUPABASE_AVATAR_BUCKET || "avatars",
};

export const DEFAULT_CREDENTIALS = {
  email: import.meta.env.VITE_DEFAULT_USER_EMAIL || "ucup@sobatpodium.id",
  password: import.meta.env.VITE_DEFAULT_USER_PASSWORD || "password123",
};

export const DEMO_ACCOUNTS = [
  {
    email: "ucup@sobatpodium.id",
    name: "Ucup Pratama",
    institution: "Universitas Indonesia",
    role: "Mobile & Backend Dev",
    password: "password123",
  },
  {
    email: "yanti@sobatpodium.id",
    name: "Yanti Maharani",
    institution: "Institut Teknologi Bandung",
    role: "UI/UX & Product Designer",
    password: "password123",
  },
  {
    email: "dimas@sobatpodium.id",
    name: "Dimas Saputra",
    institution: "Universitas Gadjah Mada",
    role: "Business Analyst & Hustler",
    password: "password123",
  },
  {
    email: "rani@sobatpodium.id",
    name: "Rani Kusuma",
    institution: "Institut Teknologi Sepuluh Nopember",
    role: "Backend & Data Engineer",
    password: "password123",
  },
];

const TOKEN_STORAGE_KEY = "gemilang_sobatpodium_token";
const USER_STORAGE_KEY = "gemilang_sobatpodium_user";

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredSession(token, user) {
  try {
    if (token) localStorage.setItem(TOKEN_STORAGE_KEY, token);
    if (user) localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearStoredSession() {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

async function parseJsonResponse(response) {
  const text = await response.text();
  let json;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }

  if (!response.ok) {
    const detailMsg =
      json?.errors && Array.isArray(json.errors) && json.errors.length > 0
        ? ` (${json.errors.map((e) => e.message).join(", ")})`
        : "";
    const error = new Error(
      (json?.message || `Request gagal (HTTP ${response.status})`) + detailMsg
    );
    error.status = response.status;
    error.payload = json;
    throw error;
  }

  return json;
}

export async function apiRequest(
  endpoint,
  { method = "GET", body, headers = {}, signal, isFormData = false, retryAuth = true } = {}
) {
  const token = getStoredToken();
  const reqHeaders = { ...headers };

  if (!isFormData && body !== undefined) {
    reqHeaders["Content-Type"] = "application/json; charset=UTF-8";
  }
  if (token) {
    reqHeaders.Authorization = `Bearer ${token}`;
  }

  const url = endpoint.startsWith("http")
    ? endpoint
    : `${API_BASE_URL}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

  const response = await fetch(url, {
    method,
    headers: reqHeaders,
    body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

  if (response.status === 401 && retryAuth && !endpoint.includes("/auth/login")) {
    try {
      await ensureAuthenticated(true);
      return apiRequest(endpoint, {
        method,
        body,
        headers,
        signal,
        isFormData,
        retryAuth: false,
      });
    } catch {
      // Fall through to parseJsonResponse
    }
  }

  return parseJsonResponse(response);
}

/**
 * Memastikan sesi JWT tersedia dengan auto-login ke akun default jika belum login
 */
let authPromise = null;
export async function ensureAuthenticated(forceRelogin = false) {
  const existingToken = getStoredToken();
  const existingUser = getStoredUser();

  if (!forceRelogin && existingToken && existingUser) {
    return { token: existingToken, user: existingUser };
  }

  if (authPromise) return authPromise;

  authPromise = (async () => {
    try {
      const result = await loginUser(
        DEFAULT_CREDENTIALS.email,
        DEFAULT_CREDENTIALS.password
      );
      return result;
    } finally {
      authPromise = null;
    }
  })();

  return authPromise;
}

// ============================================================================
// 1. HEALTH CHECK
// ============================================================================
export async function checkApiHealth(signal) {
  return apiRequest("/health", { signal, retryAuth: false });
}

// ============================================================================
// 2. AUTHENTICATION (/api/v1/auth)
// ============================================================================
export async function loginUser(email, password) {
  const res = await apiRequest("/auth/login", {
    method: "POST",
    body: { email, password },
    retryAuth: false,
  });
  if (res?.data?.token) {
    setStoredSession(res.data.token, res.data.user);
  }
  return res.data;
}

export async function registerUser(payload) {
  const res = await apiRequest("/auth/register", {
    method: "POST",
    body: payload,
    retryAuth: false,
  });
  if (res?.data?.token) {
    setStoredSession(res.data.token, res.data.user);
  }
  return res.data;
}

export async function fetchCurrentUser(signal) {
  const res = await apiRequest("/auth/me", { signal });
  if (res?.data) {
    setStoredSession(getStoredToken(), res.data);
  }
  return res?.data;
}

export async function logoutUser() {
  try {
    await apiRequest("/auth/logout", { method: "POST", retryAuth: false });
  } catch {
    // Ignore logout network error
  } finally {
    clearStoredSession();
  }
}

// ============================================================================
// 3. MASTER DATA (/api/v1/master)
// ============================================================================
export async function fetchMasterSkills(signal) {
  const res = await apiRequest("/master/skills", { signal, retryAuth: false });
  return res?.data || [];
}

export async function fetchMasterInterests(signal) {
  const res = await apiRequest("/master/interests", { signal, retryAuth: false });
  return res?.data || [];
}

export async function fetchMasterCategories(signal) {
  const res = await apiRequest("/master/categories", { signal, retryAuth: false });
  return res?.data || [];
}

// ============================================================================
// 4. COMPETITIONS (/api/v1/competitions)
// ============================================================================
export async function fetchCompetitions(params = {}, signal) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== "") {
      searchParams.set(key, String(val));
    }
  });
  const qs = searchParams.toString();
  const res = await apiRequest(`/competitions${qs ? `?${qs}` : ""}`, { signal });
  return {
    items: res?.data || [],
    meta: res?.meta || { page: 1, limit: 10, total: 0, total_pages: 1 },
  };
}

export async function fetchRecommendedCompetitions(signal) {
  await ensureAuthenticated();
  const res = await apiRequest("/competitions/recommended", { signal });
  return res?.data || [];
}

export async function fetchSavedCompetitions(signal) {
  await ensureAuthenticated();
  const res = await apiRequest("/competitions/saved", { signal });
  return res?.data || [];
}

export async function fetchCompetitionById(id, signal) {
  const res = await apiRequest(`/competitions/${id}`, { signal });
  return res?.data;
}

export async function createCompetition(payload) {
  await ensureAuthenticated();
  const res = await apiRequest("/competitions", {
    method: "POST",
    body: payload,
  });
  return res?.data;
}

export async function toggleSaveCompetition(id) {
  await ensureAuthenticated();
  const res = await apiRequest(`/competitions/${id}/save`, {
    method: "POST",
  });
  return res?.data;
}

// ============================================================================
// 5. PARTNER MATCHMAKING (/api/v1/matchmaking/partners)
// ============================================================================
export async function fetchMatchmakingPartners(params = {}, signal) {
  await ensureAuthenticated();
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== "") {
      searchParams.set(key, String(val));
    }
  });
  const qs = searchParams.toString();
  const res = await apiRequest(`/matchmaking/partners${qs ? `?${qs}` : ""}`, {
    signal,
  });
  return res?.data || { competition: null, partners: [] };
}

// ============================================================================
// 6. INVITATIONS & TEAMS (/api/v1/invitations & /api/v1/teams)
// ============================================================================
export async function fetchInvitations(type = "all", signal) {
  await ensureAuthenticated();
  const res = await apiRequest(`/invitations?type=${encodeURIComponent(type)}`, {
    signal,
  });
  return res?.data || [];
}

export async function sendInvitation(payload) {
  await ensureAuthenticated();
  const res = await apiRequest("/invitations", {
    method: "POST",
    body: payload,
  });
  return res?.data;
}

export async function respondToInvitation(invitationId, status) {
  await ensureAuthenticated();
  const res = await apiRequest(`/invitations/${invitationId}/respond`, {
    method: "PATCH",
    body: { status },
  });
  return res?.data;
}

export async function fetchMyTeams(signal) {
  await ensureAuthenticated();
  const res = await apiRequest("/teams/my", { signal });
  return res?.data || [];
}

export async function fetchTeamDetail(teamId, signal) {
  await ensureAuthenticated();
  const res = await apiRequest(`/teams/${teamId}`, { signal });
  return res?.data;
}

export async function createTeam(payload) {
  await ensureAuthenticated();
  const res = await apiRequest("/teams", {
    method: "POST",
    body: payload,
  });
  return res?.data;
}

export async function updateTeam(teamId, payload) {
  await ensureAuthenticated();
  const res = await apiRequest(`/teams/${teamId}`, {
    method: "PATCH",
    body: payload,
  });
  return res?.data;
}

// ============================================================================
// 7. NOTIFICATIONS (/api/v1/notifications)
// ============================================================================
export async function fetchNotifications(signal) {
  await ensureAuthenticated();
  const res = await apiRequest("/notifications", { signal });
  return (
    res?.data || {
      unread_count: 0,
      upcoming_deadlines: [],
      notifications: [],
    }
  );
}

export async function markNotificationRead(id) {
  await ensureAuthenticated();
  const res = await apiRequest(`/notifications/${id}/read`, {
    method: "PATCH",
  });
  return res?.data;
}

export async function markAllNotificationsRead() {
  await ensureAuthenticated();
  const res = await apiRequest("/notifications/read-all", {
    method: "PATCH",
  });
  return res?.data;
}

// ============================================================================
// 8. PROFILE & USERS (/api/v1/profile/me & /api/v1/users/:id)
// ============================================================================
export async function fetchMyProfile(signal) {
  await ensureAuthenticated();
  const res = await apiRequest("/profile/me", { signal });
  if (res?.data) {
    setStoredSession(getStoredToken(), res.data);
  }
  return res?.data;
}

export async function updateMyProfile(payload) {
  await ensureAuthenticated();
  const res = await apiRequest("/profile/me", {
    method: "PUT",
    body: payload,
  });
  if (res?.data) {
    setStoredSession(getStoredToken(), res.data);
  }
  return res?.data;
}

export async function uploadMyAvatar(file) {
  await ensureAuthenticated();
  const formData = new FormData();
  formData.append("avatar", file);
  const res = await apiRequest("/profile/me/avatar", {
    method: "POST",
    body: formData,
    isFormData: true,
  });
  if (res?.data) {
    setStoredSession(getStoredToken(), res.data);
  }
  return res?.data;
}

export async function updateMySkills(skills) {
  await ensureAuthenticated();
  const res = await apiRequest("/profile/me/skills", {
    method: "PUT",
    body: { skills },
  });
  return res?.data || [];
}

export async function updateMyInterests(interestIds) {
  await ensureAuthenticated();
  const res = await apiRequest("/profile/me/interests", {
    method: "PUT",
    body: { interest_ids: interestIds },
  });
  return res?.data || [];
}

export async function addMyExperience(payload) {
  await ensureAuthenticated();
  const res = await apiRequest("/profile/me/experiences", {
    method: "POST",
    body: payload,
  });
  return res?.data;
}

export async function deleteMyExperience(expId) {
  await ensureAuthenticated();
  await apiRequest(`/profile/me/experiences/${expId}`, {
    method: "DELETE",
  });
  return true;
}

export async function fetchPublicUserProfile(userId, signal) {
  await ensureAuthenticated();
  const res = await apiRequest(`/users/${userId}`, { signal });
  return res?.data;
}

// ============================================================================
// 9. DATA MAPPER: Kompetisi & Tim (be-sobatpodium) -> Format Project GEMILANG
// ============================================================================
const CATEGORY_ICON_MAP = {
  "software development": {
    icon: "code",
    iconBg: "bg-primary-container/10",
    iconColor: "text-primary-container",
  },
  "ui/ux design": {
    icon: "palette",
    iconBg: "bg-status-review/10",
    iconColor: "text-status-review",
  },
  hackathon: {
    icon: "rocket_launch",
    iconBg: "bg-priority-urgent/10",
    iconColor: "text-priority-urgent",
  },
  "business case": {
    icon: "analytics",
    iconBg: "bg-status-done/10",
    iconColor: "text-status-done",
  },
  "data science & ai": {
    icon: "database",
    iconBg: "bg-primary-container/10",
    iconColor: "text-primary-container",
  },
};

export function formatIndonesianDate(isoString) {
  if (!isoString) return "-";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return String(isoString);
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function mapCompetitionToProject(comp, myTeams = [], currentUser = null) {
  const matchedTeam = myTeams.find(
    (t) => Number(t.competition_id) === Number(comp.id)
  );

  const catKey = String(comp.category || "").toLowerCase();
  const iconStyle = CATEGORY_ICON_MAP[catKey] || {
    icon: "emoji_events",
    iconBg: "bg-primary-container/10",
    iconColor: "text-primary-container",
  };

  const daysLeft = Number(comp.days_until_deadline);
  const isExpired = Boolean(comp.is_expired) || (!Number.isNaN(daysLeft) && daysLeft < 0);

  let status;
  let progress;

  if (isExpired) {
    status = "Completed";
    progress = 100;
  } else if (matchedTeam) {
    const memberCount = Number(matchedTeam.member_count) || matchedTeam.members?.length || 1;
    const maxMembers = Number(comp.max_team_members) || 3;
    progress = Math.min(100, Math.round((memberCount / maxMembers) * 100));
    status = matchedTeam.status === "full" ? "Completed" : "In Progress";
  } else if (comp.is_saved) {
    status = "In Progress";
    progress = 65;
  } else if (!Number.isNaN(daysLeft) && daysLeft <= 7) {
    status = "On Hold";
    progress = 45;
  } else {
    status = "Planning";
    progress = 35;
  }

  const skillNames = (comp.required_skills || []).map((s) => s.name).slice(0, 3);
  const milestoneParts = [
    comp.organizer,
    comp.mode ? `Mode ${comp.mode}` : null,
    comp.distance_km !== null && comp.distance_km !== undefined
      ? `${comp.distance_km} km`
      : null,
    matchedTeam
      ? `Tim: ${matchedTeam.name} (${matchedTeam.member_count}/${comp.max_team_members})`
      : skillNames.length > 0
      ? `Skill: ${skillNames.join(", ")}`
      : comp.prize_info,
  ].filter(Boolean);

  const members =
    matchedTeam && Array.isArray(matchedTeam.members) && matchedTeam.members.length > 0
      ? matchedTeam.members.map((m) => ({
          id: m.user_id,
          name: m.full_name,
          avatar:
            m.avatar_url ||
            `https://ui-avatars.com/api/?name=${encodeURIComponent(
              m.full_name || "User"
            )}&background=2563EB&color=fff`,
          role: m.role,
        }))
      : currentUser
      ? [
          {
            id: currentUser.id,
            name: currentUser.full_name,
            avatar:
              currentUser.avatar_url ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(
                currentUser.full_name || "User"
              )}&background=2563EB&color=fff`,
          },
        ]
      : [];

  return {
    id: comp.id,
    name: comp.title,
    description: comp.description,
    category: comp.category,
    organizer: comp.organizer,
    mode: comp.mode,
    location_name: comp.location_name,
    distance_km: comp.distance_km,
    prize_info: comp.prize_info,
    registration_url: comp.registration_url,
    min_team_members: comp.min_team_members,
    max_team_members: comp.max_team_members,
    required_skills: comp.required_skills || [],
    is_saved: Boolean(comp.is_saved),
    days_until_deadline: comp.days_until_deadline,
    status,
    deadline: formatIndonesianDate(comp.deadline),
    rawDeadline: comp.deadline,
    progress,
    milestone: milestoneParts.join(" • "),
    milestoneAlert: !isExpired && !Number.isNaN(daysLeft) && daysLeft <= 7,
    icon: iconStyle.icon,
    iconBg: iconStyle.iconBg,
    iconColor: iconStyle.iconColor,
    members,
    team: matchedTeam || null,
    isFromApi: true,
  };
}
