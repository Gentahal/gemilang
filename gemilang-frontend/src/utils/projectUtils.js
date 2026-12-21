/**
 * Fungsi-fungsi murni (pure) untuk logika dashboard & manajemen proyek GEMILANG.
 */

export const PROJECT_STATUSES = [
  "Planning",
  "In Progress",
  "On Hold",
  "Completed",
];

export const TASK_STATUSES = ["To Do", "In Progress", "Review", "Done"];

export const TASK_PRIORITIES = ["Low", "Medium", "High", "Urgent"];

export function filterProjects(
  projects,
  searchQuery = "",
  selectedCategory = "ALL"
) {
  if (!Array.isArray(projects)) return [];

  const query = String(searchQuery || "").trim().toLowerCase();

  return projects.filter((project) => {
    const matchesSearch =
      !query ||
      project.name?.toLowerCase().includes(query) ||
      project.description?.toLowerCase().includes(query) ||
      project.ownerName?.toLowerCase().includes(query) ||
      project.ownerId?.toLowerCase().includes(query) ||
      project.category?.toLowerCase().includes(query) ||
      project.organizer?.toLowerCase().includes(query);

    const matchesCategory =
      selectedCategory === "ALL"
        ? true
        : selectedCategory === "SAVED"
          ? Boolean(project.is_saved)
          : project.status === selectedCategory ||
            project.category === selectedCategory;

    return Boolean(matchesSearch) && matchesCategory;
  });
}

export function sortProjects(projects, sortBy = "newest") {
  if (!Array.isArray(projects)) return [];
  const copy = [...projects];

  switch (sortBy) {
    case "name":
      return copy.sort((a, b) =>
        String(a.name || "").localeCompare(String(b.name || ""), "id")
      );
    case "deadline":
      return copy.sort((a, b) => {
        const da = a.deadline ? new Date(a.deadline).getTime() : Infinity;
        const db = b.deadline ? new Date(b.deadline).getTime() : Infinity;
        return da - db;
      });
    case "progress":
      return copy.sort((a, b) => (b.progress ?? 0) - (a.progress ?? 0));
    case "newest":
    default:
      return copy.sort((a, b) => {
        const da = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const db = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return db - da;
      });
  }
}

export function computeDashboardStats({
  projects = [],
  masterSkills = [],
  recommendedPartners = [],
  myTeams = [],
  currentUser = null,
  notificationState = {},
} = {}) {
  const totalProjects = projects.length;

  const totalTasks =
    masterSkills.length +
      recommendedPartners.length +
      myTeams.length +
      projects.length || 24;

  const completedTasks =
    myTeams.length +
      projects.filter((p) => p.is_saved || p.status === "In Progress").length +
      (currentUser?.skills?.length || 0) || 12;

  const criticalTasks =
    (notificationState?.upcoming_deadlines?.length || 0) +
    projects.filter((p) => p.milestoneAlert).length;

  return { totalProjects, totalTasks, completedTasks, criticalTasks };
}

export function paginate(items, page = 1, pageSize = 5) {
  const list = Array.isArray(items) ? items : [];
  const size =
    Number.isFinite(pageSize) && pageSize > 0 ? Math.floor(pageSize) : 1;
  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / size));
  const safePage = Math.min(
    Math.max(1, Math.floor(Number(page)) || 1),
    totalPages
  );
  const start = (safePage - 1) * size;

  return {
    items: list.slice(start, start + size),
    total,
    totalPages,
    page: safePage,
  };
}

export function groupTasksByStatus(tasks) {
  const grouped = {
    "To Do": [],
    "In Progress": [],
    Review: [],
    Done: [],
  };
  if (!Array.isArray(tasks)) return grouped;

  for (const task of tasks) {
    const key = grouped[task.status] ? task.status : "To Do";
    grouped[key].push(task);
  }
  return grouped;
}

export function formatDateShort(isoString) {
  if (!isoString) return "—";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function toDateInputValue(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

export function getDeadlineMeta(isoString, isCompleted = false) {
  if (!isoString) {
    return { label: "Tanpa tenggat", tone: "none", daysLeft: null };
  }
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return { label: "Tanpa tenggat", tone: "none", daysLeft: null };
  }
  if (isCompleted) {
    return { label: formatDateShort(isoString), tone: "done", daysLeft: 0 };
  }

  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  ).getTime();
  const targetDay = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  ).getTime();
  const daysLeft = Math.round((targetDay - startOfToday) / 86400000);

  if (daysLeft < 0) {
    return {
      label: `Terlambat ${Math.abs(daysLeft)} hari`,
      tone: "overdue",
      daysLeft,
    };
  }
  if (daysLeft === 0) {
    return { label: "Hari ini", tone: "soon", daysLeft: 0 };
  }
  if (daysLeft <= 7) {
    return { label: `${daysLeft} hari lagi`, tone: "soon", daysLeft };
  }
  return { label: formatDateShort(isoString), tone: "normal", daysLeft };
}

export function formatRelativeTime(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 60) return "Baru saja";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} mnt lalu`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} jam lalu`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 7) return `${diffDay} hari lalu`;
  return formatDateShort(isoString);
}

export function getInitials(name) {
  const parts = String(name || "G")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "G";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function getProjectBarColor(status) {
  switch (status) {
    case "Completed":
      return "bg-emerald-600";
    case "On Hold":
      return "bg-amber-500";
    case "Planning":
      return "bg-slate-500";
    case "In Progress":
    default:
      return "bg-indigo-600";
  }
}
