/**
 * Fungsi-fungsi murni (pure) untuk logika dashboard GEMILANG.
 *
 * KONTRAK FUNGSI
 * ---------------------------------------------------------------------------
 * filterProjects(projects, searchQuery, selectedCategory)
 *   Seharusnya : mengembalikan array baru berisi project yang namanya /
 *                kategorinya / penyelenggaranya mengandung searchQuery
 *                (case-insensitive) DAN cocok dengan kategori terpilih
 *                ("ALL" = semua, "SAVED" = is_saved true, selain itu =
 *                kategori persis sama).
 *   Tidak      : mengubah array input, atau melempar error bila projects
 *                bukan array / field project bernilai undefined.
 *
 * computeDashboardStats({ projects, masterSkills, recommendedPartners,
 *                         myTeams, currentUser, notificationState })
 *   Seharusnya : menghasilkan totalProjects, totalTasks, completedTasks,
 *                criticalTasks. totalTasks/completedTasks memakai fallback
 *                24 / 12 bila hasil penjumlahan 0.
 *   Tidak      : crash bila salah satu input kosong/undefined.
 *
 * paginate(items, page, pageSize)
 *   Seharusnya : mengembalikan { items, total, totalPages, page } dengan
 *                page dibatasi pada rentang [1, totalPages].
 *   Tidak      : mengembalikan nilai negatif / NaN, atau melempar error bila
 *                items kosong atau pageSize tidak valid (fallback 1 item).
 */

export function filterProjects(projects, searchQuery = "", selectedCategory = "ALL") {
  if (!Array.isArray(projects)) return [];

  const query = String(searchQuery || "").trim().toLowerCase();

  return projects.filter((project) => {
    const matchesSearch =
      !query ||
      project.name?.toLowerCase().includes(query) ||
      project.category?.toLowerCase().includes(query) ||
      project.organizer?.toLowerCase().includes(query);

    const matchesCategory =
      selectedCategory === "ALL"
        ? true
        : selectedCategory === "SAVED"
        ? Boolean(project.is_saved)
        : project.category === selectedCategory;

    return Boolean(matchesSearch) && matchesCategory;
  });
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
  const size = Number.isFinite(pageSize) && pageSize > 0 ? Math.floor(pageSize) : 1;
  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / size));
  const safePage = Math.min(Math.max(1, Math.floor(Number(page)) || 1), totalPages);
  const start = (safePage - 1) * size;

  return {
    items: list.slice(start, start + size),
    total,
    totalPages,
    page: safePage,
  };
}
