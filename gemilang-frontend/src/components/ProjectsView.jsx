import { useState, useMemo } from "react";
import {
  Plus,
  Calendar,
  Pencil,
  Trash2,
  FolderKanban,
  ArrowUpRight,
} from "lucide-react";
import {
  PROJECT_STATUSES,
  filterProjects,
  getDeadlineMeta,
  getProjectBarColor,
  paginate,
  sortProjects,
} from "../utils/projectUtils";
import { ProjectStatusBadge } from "./ui/Badges";

const PAGE_SIZE = 8;

export default function ProjectsView({
  projects = [],
  searchQuery = "",
  isLoading = false,
  onSelectProject,
  onOpenNewProject,
  onEditProject,
  onDeleteProject,
}) {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const matching = filterProjects(projects, searchQuery, statusFilter);
    return sortProjects(matching, sortBy);
  }, [projects, searchQuery, statusFilter, sortBy]);

  const { items: visibleProjects } = paginate(filtered, 1, page * PAGE_SIZE);
  const hasMore = visibleProjects.length < filtered.length;

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-slate-900">
            Proyek
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            {filtered.length} proyek ditampilkan
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <label htmlFor="project-sort" className="sr-only">
            Urutkan proyek
          </label>
          <select
            id="project-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="h-9 px-3 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none cursor-pointer"
          >
            <option value="newest">Terbaru</option>
            <option value="deadline">Tenggat Terdekat</option>
            <option value="progress">Progres Tertinggi</option>
            <option value="name">Nama (A–Z)</option>
          </select>

          <button
            type="button"
            onClick={onOpenNewProject}
            className="h-9 px-3.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Proyek Baru</span>
          </button>
        </div>
      </div>

      {/* Status Filter Pills */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {["ALL", ...PROJECT_STATUSES].map((status) => {
          const isActive = statusFilter === status;
          const count =
            status === "ALL"
              ? projects.length
              : projects.filter((p) => p.status === status).length;
          return (
            <button
              key={status}
              type="button"
              onClick={() => {
                setStatusFilter(status);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                isActive
                  ? "bg-slate-900 text-white"
                  : "bg-white border border-slate-200/80 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <span>{status === "ALL" ? "Semua" : status}</span>
              <span
                className={`text-[11px] tabular-nums ${
                  isActive ? "text-slate-300" : "text-slate-400"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Project Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-44 rounded-xl bg-white border border-slate-200/70 animate-pulse"
            />
          ))}
        </div>
      ) : visibleProjects.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-slate-300 py-14 px-6 text-center flex flex-col items-center">
          <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mb-3">
            <FolderKanban className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-slate-900">
            Tidak ada proyek ditemukan
          </p>
          <p className="text-xs text-slate-500 mt-1 max-w-sm">
            {searchQuery || statusFilter !== "ALL"
              ? "Coba ubah kata kunci pencarian atau pilih filter status lain."
              : "Buat proyek baru untuk mulai mengelola tugas dan progres tim."}
          </p>
          <button
            type="button"
            onClick={onOpenNewProject}
            className="mt-4 h-9 px-4 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Buat Proyek Baru</span>
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {visibleProjects.map((project) => {
              const deadline = getDeadlineMeta(
                project.deadline,
                project.status === "Completed"
              );
              const progress = project.progress ?? 0;

              return (
                <div
                  key={project.id}
                  className="group bg-white rounded-xl border border-slate-200/85 p-5 shadow-card hover:border-slate-300 transition-all flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <ProjectStatusBadge status={project.status} />
                      <div className="flex items-center gap-0.5 opacity-80 group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={() => onEditProject?.(project)}
                          aria-label={`Edit ${project.name}`}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteProject?.(project)}
                          aria-label={`Hapus ${project.name}`}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectProject(project.id)}
                      className="mt-3 w-full text-left cursor-pointer"
                    >
                      <h3 className="text-[15px] font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors flex items-center gap-1">
                        <span className="truncate">{project.name}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-indigo-600 shrink-0 transition-colors" />
                      </h3>
                      <p className="text-xs text-slate-500 line-clamp-2 mt-1.5 leading-relaxed min-h-[2rem]">
                        {project.description || "Belum ada deskripsi proyek."}
                      </p>
                    </button>
                  </div>

                  <div className="flex flex-col gap-3">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-slate-500 tabular-nums">
                          {project.completedTaskCount ?? 0}/
                          {project.taskCount ?? 0} tugas selesai
                        </span>
                        <span className="font-semibold text-slate-800 tabular-nums">
                          {progress}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${getProjectBarColor(
                            project.status
                          )}`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                      <span className="truncate max-w-[55%]">
                        {project.ownerName || project.ownerId || "Tim Gemilang"}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 shrink-0 ${
                          deadline.tone === "overdue"
                            ? "text-rose-600 font-medium"
                            : deadline.tone === "soon"
                              ? "text-amber-700 font-medium"
                              : ""
                        }`}
                      >
                        <Calendar className="w-3 h-3" />
                        {deadline.label}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {hasMore && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setPage((p) => p + 1)}
                className="px-4 py-2 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Muat lebih banyak ({visibleProjects.length}/{filtered.length})
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
