import { useState, useMemo } from "react";
import { Plus, Kanban, List, Check } from "lucide-react";
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  getDeadlineMeta,
} from "../utils/projectUtils";
import { PriorityBadge } from "./ui/Badges";
import KanbanBoard from "./KanbanBoard";

export default function GlobalTasksView({
  tasks = [],
  projects = [],
  searchQuery = "",
  onMoveTask,
  onSelectTask,
  onOpenNewTask,
}) {
  const [viewMode, setViewMode] = useState("kanban");
  const [projectFilter, setProjectFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((t) => {
      const matchSearch =
        !q ||
        t.title?.toLowerCase().includes(q) ||
        t.description?.toLowerCase().includes(q) ||
        t.projectName?.toLowerCase().includes(q) ||
        t.assignee?.toLowerCase().includes(q);
      const matchProject =
        projectFilter === "ALL" || t.projectId === projectFilter;
      const matchPriority =
        priorityFilter === "ALL" || t.priority === priorityFilter;
      return matchSearch && matchProject && matchPriority;
    });
  }, [tasks, searchQuery, projectFilter, priorityFilter]);

  return (
    <div className="flex flex-col gap-5">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-slate-900">
            Papan Tugas
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            {filteredTasks.length} tugas lintas proyek
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            aria-label="Filter proyek"
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="h-9 px-3 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700 cursor-pointer"
          >
            <option value="ALL">Semua Proyek</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter prioritas"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="h-9 px-3 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700 cursor-pointer"
          >
            <option value="ALL">Semua Prioritas</option>
            {TASK_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <div className="inline-flex p-0.5 rounded-lg bg-slate-200/60">
            <button
              type="button"
              onClick={() => setViewMode("kanban")}
              aria-label="Tampilan Kanban"
              className={`p-1.5 rounded-md cursor-pointer ${
                viewMode === "kanban"
                  ? "bg-white text-slate-900 shadow-card"
                  : "text-slate-500"
              }`}
            >
              <Kanban className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="Tampilan Daftar"
              className={`p-1.5 rounded-md cursor-pointer ${
                viewMode === "list"
                  ? "bg-white text-slate-900 shadow-card"
                  : "text-slate-500"
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            disabled={projects.length === 0}
            onClick={() =>
              onOpenNewTask?.(
                "To Do",
                projectFilter !== "ALL" ? projectFilter : ""
              )
            }
            className="h-9 px-3.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tugas Baru</span>
          </button>
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-slate-300 py-14 px-6 text-center">
          <p className="text-sm font-medium text-slate-800">
            Buat proyek terlebih dahulu
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Setiap tugas terhubung ke sebuah proyek agar progres terhitung
            otomatis.
          </p>
        </div>
      ) : viewMode === "kanban" ? (
        <KanbanBoard
          tasks={filteredTasks}
          showProjectLabel
          onMoveTask={onMoveTask}
          onSelectTask={onSelectTask}
          onQuickAddTask={(colStatus) =>
            onOpenNewTask?.(
              colStatus,
              projectFilter !== "ALL" ? projectFilter : ""
            )
          }
        />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-card divide-y divide-slate-100">
          {filteredTasks.length === 0 ? (
            <p className="py-12 text-center text-xs text-slate-400">
              Tidak ada tugas sesuai filter ini.
            </p>
          ) : (
            filteredTasks.map((task) => {
              const isDone = task.status === "Done";
              const dl = getDeadlineMeta(task.dueDate, isDone);

              return (
                <div
                  key={task.id}
                  className="px-5 py-3.5 hover:bg-slate-50/70 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() =>
                        onMoveTask?.(task, isDone ? "To Do" : "Done")
                      }
                      aria-label={`Tandai ${task.title}`}
                      className={`mt-0.5 w-4.5 h-4.5 rounded-full border flex items-center justify-center shrink-0 cursor-pointer ${
                        isDone
                          ? "bg-emerald-600 border-emerald-600 text-white"
                          : "border-slate-300 hover:border-indigo-500 bg-white"
                      }`}
                    >
                      {isDone && <Check className="w-3 h-3" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectTask?.(task)}
                      className="min-w-0 text-left flex-1 cursor-pointer"
                    >
                      <p
                        className={`text-sm font-medium ${
                          isDone
                            ? "text-slate-400 line-through"
                            : "text-slate-900 hover:text-indigo-700"
                        }`}
                      >
                        {task.title}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {task.projectName || "Proyek"}
                        {task.assignee ? ` · ${task.assignee}` : ""}
                      </p>
                    </button>
                  </div>

                  <div className="flex items-center gap-2.5 flex-wrap pl-7 sm:pl-0">
                    <PriorityBadge priority={task.priority} />
                    {task.dueDate && (
                      <span
                        className={`text-xs tabular-nums ${
                          dl.tone === "overdue"
                            ? "text-rose-600 font-medium"
                            : dl.tone === "soon"
                              ? "text-amber-700 font-medium"
                              : "text-slate-400"
                        }`}
                      >
                        {dl.label}
                      </span>
                    )}
                    <select
                      aria-label={`Status ${task.title}`}
                      value={task.status}
                      onChange={(e) => onMoveTask?.(task, e.target.value)}
                      className="h-7 px-2 rounded-md border border-slate-200 bg-white text-xs text-slate-700 cursor-pointer"
                    >
                      {TASK_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
