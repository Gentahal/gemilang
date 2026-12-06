import { useState } from "react";
import ProjectCard from "./ProjectCard";
import { paginate } from "../utils/projectUtils";

const PAGE_SIZE = 5;

export default function ProjectList({
  projects = [],
  isLoading = false,
  isApiConnected = false,
  selectedCategory = "ALL",
  categories = [],
  onSelectCategory,
  onDeleteProject,
  onToggleSaveProject,
  onOpenForm,
  onResetMock,
}) {
  // Optimisasi: "load more" — hanya render PAGE_SIZE item pertama, bukan semua.
  // Reset ke halaman 1 saat daftar berubah (pola "adjust state during render").
  const [page, setPage] = useState(1);
  const [prevProjects, setPrevProjects] = useState(projects);
  if (prevProjects !== projects) {
    setPrevProjects(projects);
    setPage(1);
  }
  const visibleCount = page * PAGE_SIZE;
  const { items: visibleProjects } = paginate(projects, 1, visibleCount);
  const hasMore = visibleProjects.length < projects.length;

  return (
    <div className="lg:col-span-7 xl:col-span-8 p-space-lg rounded-xl bg-surface shadow-sm flex flex-col">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm pb-space-md border-b border-border/50">
        <div className="flex items-center gap-space-sm">
          <div className="p-2 rounded-lg bg-surface-container-low text-primary-container">
            <span className="material-symbols-outlined text-lg" aria-hidden="true">
              layers
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-title-md text-title-md font-bold text-on-surface">
                Project &amp; Kompetisi Prioritas
              </h2>
              <span
                className={`px-2 py-0.5 rounded-full font-label-sm text-label-sm font-semibold flex items-center gap-1 ${
                  isApiConnected
                    ? "bg-status-done/15 text-status-done"
                    : "bg-surface-container-high text-secondary"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isApiConnected ? "bg-status-done" : "bg-secondary"
                  }`}
                ></span>
                {isApiConnected
                  ? `GET /api/v1/competitions (${projects.length})`
                  : `Local Mode (${projects.length})`}
              </span>
            </div>
            <p className="font-label-sm text-label-sm text-secondary">
              Sinkronisasi langsung dengan tabel competitions &amp; teams di PostgreSQL Neon
            </p>
          </div>
        </div>

        <div className="flex items-center gap-space-sm">
          {onResetMock && (
            <button
              type="button"
              onClick={onResetMock}
              className="text-secondary hover:text-primary-container font-label-md text-label-md flex items-center gap-1 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-xs" aria-hidden="true">
                sync
              </span>
              Muat Ulang API
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Chips */}
      {categories.length > 0 && onSelectCategory && (
        <div className="flex items-center gap-1.5 flex-wrap pt-space-sm">
          <button
            type="button"
            onClick={() => onSelectCategory("ALL")}
            className={`px-2.5 py-1 rounded-full font-label-sm text-label-sm transition-colors cursor-pointer ${
              selectedCategory === "ALL"
                ? "bg-primary-container text-on-primary font-semibold"
                : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container"
            }`}
          >
            Semua Kategori
          </button>
          <button
            type="button"
            onClick={() => onSelectCategory("SAVED")}
            className={`px-2.5 py-1 rounded-full font-label-sm text-label-sm transition-colors cursor-pointer flex items-center gap-1 ${
              selectedCategory === "SAVED"
                ? "bg-primary-container text-on-primary font-semibold"
                : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container"
            }`}
          >
            <span className="material-symbols-outlined text-xs" aria-hidden="true">
              bookmark
            </span>
            Disimpan
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => onSelectCategory(cat)}
              className={`px-2.5 py-1 rounded-full font-label-sm text-label-sm transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? "bg-primary-container text-on-primary font-semibold"
                  : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Conditional Rendering: Loading / Empty / List */}
      <div className="mt-space-sm flex-1">
        {isLoading ? (
          <div className="flex flex-col gap-space-sm py-space-md">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="p-space-md rounded-xl border border-border bg-surface-container-low/40 animate-pulse flex items-center justify-between"
              >
                <div className="flex items-center gap-3 w-2/3">
                  <div className="w-10 h-10 rounded-lg bg-surface-container-high"></div>
                  <div className="flex flex-col gap-2 w-full">
                    <div className="h-4 w-3/4 bg-surface-container-high rounded"></div>
                    <div className="h-3 w-1/2 bg-surface-container rounded"></div>
                  </div>
                </div>
                <div className="w-24 h-4 bg-surface-container-high rounded"></div>
              </div>
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="py-12 px-space-md text-center bg-surface-container-low/40 rounded-xl border border-dashed border-border flex flex-col items-center justify-center gap-space-sm">
            <div className="w-12 h-12 rounded-full bg-surface-container-high flex items-center justify-center text-secondary">
              <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                folder_off
              </span>
            </div>
            <p className="font-title-md text-title-md font-bold text-on-surface">
              Belum ada data project / kompetisi
            </p>
            <p className="font-body-sm text-body-sm text-secondary max-w-sm">
              Tidak ditemukan data untuk filter ini. Silakan klik tombol di bawah untuk menambahkan project/kompetisi baru ke server API.
            </p>
            <div className="flex items-center gap-space-sm mt-space-xs">
              {onOpenForm && (
                <button
                  type="button"
                  onClick={onOpenForm}
                  className="flex items-center gap-space-xs px-space-md py-2 rounded-lg bg-primary-container text-on-primary font-title-sm text-title-sm shadow-sm hover:bg-primary transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-base" aria-hidden="true">
                    add
                  </span>
                  <span>Tambah Project / Kompetisi Baru</span>
                </button>
              )}
              {onResetMock && (
                <button
                  type="button"
                  onClick={onResetMock}
                  className="flex items-center gap-space-xs px-space-md py-2 rounded-lg bg-surface border border-border text-on-surface font-title-sm text-title-sm hover:bg-surface-container-low transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-base" aria-hidden="true">
                    restart_alt
                  </span>
                  <span>Muat Ulang dari Server</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col divide-y divide-border/40">
            {visibleProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onDeleteProject={onDeleteProject}
                onToggleSaveProject={onToggleSaveProject}
              />
            ))}
            {hasMore && (
              <div className="pt-space-md flex justify-center">
                <button
                  type="button"
                  onClick={() => setPage((p) => p + 1)}
                  className="px-space-md py-2 rounded-lg bg-surface border border-border text-on-surface font-title-sm text-title-sm hover:bg-surface-container-low transition-colors cursor-pointer"
                >
                  Muat lebih banyak ({visibleProjects.length}/{projects.length})
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
