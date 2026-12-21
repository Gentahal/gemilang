import {
  FolderKanban,
  CheckCircle2,
  Clock,
  AlertCircle,
  ArrowRight,
  Plus,
  Calendar,
} from "lucide-react";
import {
  formatRelativeTime,
  getDeadlineMeta,
  getProjectBarColor,
} from "../utils/projectUtils";
import { ProjectStatusBadge, PriorityBadge } from "./ui/Badges";

const ACTION_LABELS = {
  "project.created": "membuat proyek",
  "project.updated": "memperbarui proyek",
  "project.status_changed": "mengubah status proyek",
  "project.deleted": "menghapus proyek",
  "task.created": "menambah tugas",
  "task.bulk_created": "menambahkan",
  "task.moved": "memindahkan tugas",
  "task.updated": "memperbarui tugas",
  "task.deleted": "menghapus tugas",
};

export default function OverviewView({
  currentUser,
  projects = [],
  tasks = [],
  stats = null,
  activities = [],
  isLoading = false,
  onSelectProject,
  onNavigate,
  onOpenNewProject,
  onSelectTask,
}) {
  const activeProjectsCount = projects.filter(
    (p) => p.status !== "Completed"
  ).length;

  const totalTasks = stats?.tasks?.total ?? tasks.length;
  const completedTasks =
    stats?.tasks?.done ?? tasks.filter((t) => t.status === "Done").length;
  const inProgressTasks =
    stats?.tasks?.inProgress ??
    tasks.filter((t) => t.status === "In Progress").length;
  const completionRate =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const urgentCount =
    (stats?.tasks?.overdue ?? 0) + (stats?.tasks?.dueSoon ?? 0);

  // Upcoming tasks (non-Done with dueDate, soonest first)
  const upcomingTasks = [...tasks]
    .filter((t) => t.status !== "Done" && t.dueDate)
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 5);

  const metrics = [
    {
      label: "Proyek Aktif",
      value: activeProjectsCount,
      sub: `${projects.length} total proyek`,
      icon: FolderKanban,
      iconClass: "text-indigo-600 bg-indigo-50",
    },
    {
      label: "Tugas Selesai",
      value: `${completionRate}%`,
      sub: `${completedTasks} dari ${totalTasks} tugas`,
      icon: CheckCircle2,
      iconClass: "text-emerald-600 bg-emerald-50",
    },
    {
      label: "Sedang Dikerjakan",
      value: inProgressTasks,
      sub: `${stats?.tasks?.review ?? 0} menunggu review`,
      icon: Clock,
      iconClass: "text-blue-600 bg-blue-50",
    },
    {
      label: "Perlu Perhatian",
      value: urgentCount,
      sub:
        (stats?.tasks?.overdue ?? 0) > 0
          ? `${stats.tasks.overdue} melewati tenggat`
          : "Tenggat dalam 7 hari",
      icon: AlertCircle,
      iconClass:
        urgentCount > 0
          ? "text-rose-600 bg-rose-50"
          : "text-slate-500 bg-slate-100",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Calm Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-[-0.02em] text-slate-900">
            {currentUser
              ? `Halo, ${currentUser.name.split(" ")[0]}`
              : "Ringkasan Ruang Kerja"}
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Pantau progres proyek, prioritas tugas, dan tenggat tim dalam satu
            tampilan.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate("tasks")}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 self-start sm:self-auto cursor-pointer"
        >
          <span>Buka Papan Tugas</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 4 Honest, Data-Driven Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <div
              key={m.label}
              className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-card flex flex-col justify-between gap-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">
                  {m.label}
                </span>
                <span
                  className={`w-8 h-8 rounded-lg inline-flex items-center justify-center ${m.iconClass}`}
                >
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <div>
                <p className="text-2xl font-semibold tracking-[-0.02em] text-slate-900 tabular-nums">
                  {isLoading ? "—" : m.value}
                </p>
                <p className="text-xs text-slate-500 mt-1">{m.sub}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Active Projects */}
        <section className="lg:col-span-8 bg-white rounded-xl border border-slate-200/80 shadow-card overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Proyek Terbaru
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Klik proyek untuk membuka Kanban, daftar tugas, dan asisten AI.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("projects")}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Semua proyek</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {isLoading ? (
            <div className="p-5 flex flex-col gap-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-16 rounded-lg bg-slate-100/80 animate-pulse"
                />
              ))}
            </div>
          ) : projects.length === 0 ? (
            <div className="py-14 px-6 text-center flex flex-col items-center">
              <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mb-3">
                <FolderKanban className="w-5 h-5" />
              </div>
              <p className="text-sm font-semibold text-slate-900">
                Belum ada proyek
              </p>
              <p className="text-xs text-slate-500 max-w-xs mt-1 leading-relaxed">
                Mulai dengan membuat proyek pertama Anda, lalu susun tugas secara
                manual atau dengan bantuan AI.
              </p>
              <button
                type="button"
                onClick={onOpenNewProject}
                className="mt-4 h-9 px-4 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Buat Proyek Pertama</span>
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {projects.slice(0, 6).map((project) => {
                const deadline = getDeadlineMeta(
                  project.deadline,
                  project.status === "Completed"
                );
                const progress = project.progress ?? 0;

                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => onSelectProject(project.id)}
                    className="w-full px-5 py-4 hover:bg-slate-50/80 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left cursor-pointer group"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="text-sm font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors truncate">
                          {project.name}
                        </span>
                        <ProjectStatusBadge status={project.status} />
                      </div>
                      {project.description && (
                        <p className="text-xs text-slate-500 truncate mt-1">
                          {project.description}
                        </p>
                      )}
                      <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          <span
                            className={
                              deadline.tone === "overdue"
                                ? "text-rose-600 font-medium"
                                : deadline.tone === "soon"
                                  ? "text-amber-700 font-medium"
                                  : ""
                            }
                          >
                            {deadline.label}
                          </span>
                        </span>
                        <span>·</span>
                        <span className="tabular-nums">
                          {project.completedTaskCount ?? 0}/
                          {project.taskCount ?? 0} tugas selesai
                        </span>
                      </div>
                    </div>

                    <div className="w-full sm:w-32 shrink-0 flex flex-col gap-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400">Progres</span>
                        <span className="font-medium text-slate-700 tabular-nums">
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
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Right: Upcoming Deadlines + Recent Activity */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          {/* Upcoming Deadlines */}
          <section className="bg-white rounded-xl border border-slate-200/80 shadow-card overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-100">
              <h3 className="text-sm font-semibold text-slate-900">
                Tenggat Terdekat
              </h3>
            </div>
            {upcomingTasks.length === 0 ? (
              <p className="px-5 py-6 text-xs text-slate-400 text-center">
                Tidak ada tugas dengan tenggat dalam waktu dekat.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {upcomingTasks.map((task) => {
                  const dl = getDeadlineMeta(task.dueDate, false);
                  return (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => onSelectTask?.(task)}
                      className="w-full px-5 py-3 hover:bg-slate-50/80 transition-colors text-left cursor-pointer flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-[13px] font-medium text-slate-800 truncate">
                          {task.title}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate mt-0.5">
                          {task.projectName || "Proyek"} ·{" "}
                          <span
                            className={
                              dl.tone === "overdue"
                                ? "text-rose-600 font-medium"
                                : dl.tone === "soon"
                                  ? "text-amber-700 font-medium"
                                  : ""
                            }
                          >
                            {dl.label}
                          </span>
                        </p>
                      </div>
                      <PriorityBadge priority={task.priority} />
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Recent Activity */}
          <section className="bg-white rounded-xl border border-slate-200/80 shadow-card overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">
                Aktivitas Terbaru
              </h3>
              <button
                type="button"
                onClick={() => onNavigate("activity")}
                className="text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                Lihat semua
              </button>
            </div>
            {activities.length === 0 ? (
              <p className="px-5 py-6 text-xs text-slate-400 text-center">
                Belum ada riwayat aktivitas tercatat.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {activities.slice(0, 5).map((act) => (
                  <div key={act.id} className="px-5 py-3">
                    <p className="text-xs text-slate-700 leading-relaxed">
                      <span className="font-medium text-slate-900">
                        {act.actor}
                      </span>{" "}
                      {ACTION_LABELS[act.action] || act.action}{" "}
                      <span className="font-medium text-slate-900">
                        {act.target}
                      </span>
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {act.detail ? `${act.detail} · ` : ""}
                      {formatRelativeTime(act.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
