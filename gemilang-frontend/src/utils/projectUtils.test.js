import { describe, it, expect } from "vitest";
import {
  filterProjects,
  computeDashboardStats,
  paginate,
  sortProjects,
  groupTasksByStatus,
  getDeadlineMeta,
  getInitials,
} from "./projectUtils";

const sample = () => [
  { id: 1, name: "Lomba UI/UX", category: "Design", organizer: "Kemendikbud", status: "Planning", progress: 20, is_saved: true },
  { id: 2, name: "Hackathon Nasional", category: "Technology", organizer: "Gemastik", status: "In Progress", progress: 75 },
  { id: 3, name: "Business Case", category: "Business", organizer: "BEM UI", status: "Completed", progress: 100, is_saved: false },
];

describe("filterProjects", () => {
  it("mengembalikan semua project bila query kosong dan kategori ALL (happy path)", () => {
    const projects = sample();
    const result = filterProjects(projects, "", "ALL");
    expect(result).toHaveLength(3);
  });

  it("mencari case-insensitive pada nama, kategori, dan organizer", () => {
    const projects = sample();
    expect(filterProjects(projects, "HACKATHON", "ALL").map((p) => p.id)).toEqual([2]);
    expect(filterProjects(projects, "design", "ALL").map((p) => p.id)).toEqual([1]);
    expect(filterProjects(projects, "bem", "ALL").map((p) => p.id)).toEqual([3]);
  });

  it("memfilter kategori SAVED, kategori spesifik, dan status proyek", () => {
    const projects = sample();
    expect(filterProjects(projects, "", "SAVED").map((p) => p.id)).toEqual([1]);
    expect(filterProjects(projects, "", "Technology").map((p) => p.id)).toEqual([2]);
    expect(filterProjects(projects, "", "In Progress").map((p) => p.id)).toEqual([2]);
  });

  it("edge: input bukan array atau field undefined tidak menyebabkan error", () => {
    expect(filterProjects(null, "a", "ALL")).toEqual([]);
    expect(filterProjects([{ id: 9 }], "abc", "ALL")).toEqual([]);
  });

  it("tidak memutasi array input", () => {
    const projects = sample();
    const copy = JSON.parse(JSON.stringify(projects));
    filterProjects(projects, "lomba", "ALL");
    expect(projects).toEqual(copy);
  });
});

describe("computeDashboardStats", () => {
  it("menghitung statistik dari data (happy path)", () => {
    const stats = computeDashboardStats({
      projects: [
        { status: "In Progress", milestoneAlert: true },
        { is_saved: true },
        { status: "Planning" },
      ],
      masterSkills: [1, 2],
      recommendedPartners: [1],
      myTeams: [1],
      currentUser: { skills: [1, 2] },
      notificationState: { upcoming_deadlines: [1, 2] },
    });
    expect(stats.totalProjects).toBe(3);
    expect(stats.totalTasks).toBe(2 + 1 + 1 + 3);
    expect(stats.completedTasks).toBe(1 + 2 + 2);
    expect(stats.criticalTasks).toBe(2 + 1);
  });

  it("edge: tanpa data memakai fallback 24 dan 12", () => {
    const stats = computeDashboardStats({});
    expect(stats).toEqual({
      totalProjects: 0,
      totalTasks: 24,
      completedTasks: 12,
      criticalTasks: 0,
    });
  });

  it("edge: tanpa argumen dan notificationState null tidak crash", () => {
    expect(() => computeDashboardStats()).not.toThrow();
    expect(computeDashboardStats({ notificationState: null }).criticalTasks).toBe(0);
  });
});

describe("paginate", () => {
  const items = Array.from({ length: 12 }, (_, i) => i + 1);

  it("mengembalikan halaman pertama dengan ukuran benar (happy path)", () => {
    const r = paginate(items, 1, 5);
    expect(r.items).toEqual([1, 2, 3, 4, 5]);
    expect(r.totalPages).toBe(3);
    expect(r.total).toBe(12);
  });

  it("halaman terakhir berisi sisa data", () => {
    expect(paginate(items, 3, 5).items).toEqual([11, 12]);
  });

  it("edge: page di luar rentang dibatasi, list kosong & pageSize invalid aman", () => {
    expect(paginate(items, 99, 5).page).toBe(3);
    expect(paginate(items, -4, 5).page).toBe(1);
    expect(paginate(items, "abc", 5).page).toBe(1);
    expect(paginate([], 1, 5)).toEqual({ items: [], total: 0, totalPages: 1, page: 1 });
    expect(paginate(items, 1, 0).items).toEqual([1]);
    expect(paginate(undefined, 1, 5).items).toEqual([]);
  });
});

describe("sortProjects & Kanban helpers", () => {
  it("mengurutkan proyek berdasarkan progres dan nama tanpa mutasi", () => {
    const projects = sample();
    expect(sortProjects(projects, "progress").map((p) => p.id)).toEqual([3, 2, 1]);
    expect(sortProjects(projects, "name").map((p) => p.id)).toEqual([3, 2, 1]);
  });

  it("mengelompokkan tugas berdasarkan 4 kolom status Kanban", () => {
    const grouped = groupTasksByStatus([
      { id: "a", status: "To Do" },
      { id: "b", status: "In Progress" },
      { id: "c", status: "Done" },
      { id: "d", status: "Unknown" },
    ]);
    expect(grouped["To Do"]).toHaveLength(2);
    expect(grouped["In Progress"]).toHaveLength(1);
    expect(grouped.Review).toHaveLength(0);
    expect(grouped.Done).toHaveLength(1);
  });

  it("menghitung meta deadline dan inisial nama dengan aman", () => {
    expect(getDeadlineMeta(null).tone).toBe("none");
    expect(getDeadlineMeta("2020-01-01T00:00:00Z", false).tone).toBe("overdue");
    expect(getDeadlineMeta("2020-01-01T00:00:00Z", true).tone).toBe("done");
    expect(getInitials("Genta Halilintar")).toBe("GH");
    expect(getInitials("Admin")).toBe("AD");
  });
});
