import { useState } from "react";
import { Calendar, Plus, GripVertical, Folder } from "lucide-react";
import {
  TASK_STATUSES,
  getDeadlineMeta,
  getInitials,
  groupTasksByStatus,
} from "../utils/projectUtils";
import { PriorityBadge } from "./ui/Badges";

const COLUMN_ACCENT = {
  "To Do": "bg-slate-400",
  "In Progress": "bg-blue-500",
  Review: "bg-violet-500",
  Done: "bg-emerald-500",
};

export default function KanbanBoard({
  tasks = [],
  showProjectLabel = false,
  onMoveTask,
  onSelectTask,
  onQuickAddTask,
}) {
  const [draggingId, setDraggingId] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);

  const grouped = groupTasksByStatus(tasks);

  const handleDrop = (targetStatus) => {
    setDragOverCol(null);
    if (!draggingId) return;
    const task = tasks.find((t) => t.id === draggingId);
    setDraggingId(null);
    if (task && task.status !== targetStatus) {
      onMoveTask?.(task, targetStatus);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
      {TASK_STATUSES.map((status) => {
        const items = grouped[status] || [];
        const isOver = dragOverCol === status;

        return (
          <div
            key={status}
            onDragOver={(e) => {
              e.preventDefault();
              if (dragOverCol !== status) setDragOverCol(status);
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) {
                setDragOverCol(null);
              }
            }}
            onDrop={(e) => {
              e.preventDefault();
              handleDrop(status);
            }}
            className={`rounded-xl border transition-colors p-3 flex flex-col gap-2.5 min-h-[280px] ${
              isOver
                ? "bg-indigo-50/50 border-indigo-300 border-dashed"
                : "bg-slate-100/60 border-slate-200/70"
            }`}
          >
            {/* Column Header */}
            <div className="flex items-center justify-between px-1 pb-0.5">
              <div className="flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full ${COLUMN_ACCENT[status]}`}
                />
                <h3 className="text-[13px] font-semibold text-slate-800">
                  {status}
                </h3>
                <span className="text-[11px] font-medium text-slate-500 bg-white px-1.5 py-0.5 rounded-md border border-slate-200/80 tabular-nums">
                  {items.length}
                </span>
              </div>

              {onQuickAddTask && (
                <button
                  type="button"
                  onClick={() => onQuickAddTask(status)}
                  aria-label={`Tambah tugas di kolom ${status}`}
                  className="p-1 rounded-md text-slate-400 hover:text-slate-800 hover:bg-white transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Cards */}
            <div className="flex flex-col gap-2">
              {items.length === 0 ? (
                <div className="py-8 px-3 rounded-lg border border-dashed border-slate-200/90 text-center">
                  <p className="text-xs text-slate-400">Belum ada tugas</p>
                </div>
              ) : (
                items.map((task) => {
                  const deadline = getDeadlineMeta(
                    task.dueDate,
                    task.status === "Done"
                  );
                  const deadlineToneClass =
                    deadline.tone === "overdue"
                      ? "text-rose-600 font-medium"
                      : deadline.tone === "soon"
                        ? "text-amber-700 font-medium"
                        : "text-slate-400";

                  return (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={() => setDraggingId(task.id)}
                      onDragEnd={() => {
                        setDraggingId(null);
                        setDragOverCol(null);
                      }}
                      className={`group rounded-xl bg-white border border-slate-200/85 p-3.5 shadow-card hover:border-slate-300 transition-all ${
                        draggingId === task.id ? "opacity-50 scale-[0.98]" : ""
                      }`}
                    >
                      {/* Top row: Priority + Grip */}
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <PriorityBadge priority={task.priority} />
                        <GripVertical
                          className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-400 cursor-grab shrink-0"
                          aria-hidden="true"
                        />
                      </div>

                      {/* Title & Description */}
                      <button
                        type="button"
                        onClick={() => onSelectTask?.(task)}
                        className="w-full text-left cursor-pointer"
                      >
                        <p
                          className={`text-[13.5px] font-medium leading-snug ${
                            task.status === "Done"
                              ? "text-slate-500 line-through"
                              : "text-slate-900 group-hover:text-indigo-700"
                          } transition-colors`}
                        >
                          {task.title}
                        </p>
                        {task.description && (
                          <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                            {task.description}
                          </p>
                        )}
                      </button>

                      {/* Optional project pill (global view) */}
                      {showProjectLabel && task.projectName && (
                        <div className="mt-2.5 flex items-center gap-1 text-[11px] text-slate-500">
                          <Folder className="w-3 h-3 text-slate-400 shrink-0" />
                          <span className="truncate">{task.projectName}</span>
                        </div>
                      )}

                      {/* Footer: Due date, Assignee, Quick Status Select */}
                      <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          {task.assignee ? (
                            <span
                              title={task.assignee}
                              className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 min-w-0"
                            >
                              <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-semibold inline-flex items-center justify-center shrink-0">
                                {getInitials(task.assignee)}
                              </span>
                              <span className="truncate max-w-[72px]">
                                {task.assignee}
                              </span>
                            </span>
                          ) : null}

                          {task.dueDate && (
                            <span
                              className={`inline-flex items-center gap-1 text-[11px] tabular-nums shrink-0 ${deadlineToneClass}`}
                            >
                              <Calendar className="w-3 h-3" />
                              {deadline.label}
                            </span>
                          )}
                        </div>

                        <label className="sr-only" htmlFor={`move-${task.id}`}>
                          Ubah status {task.title}
                        </label>
                        <select
                          id={`move-${task.id}`}
                          value={task.status}
                          onChange={(e) => onMoveTask?.(task, e.target.value)}
                          className="text-[11px] text-slate-500 bg-slate-50 hover:bg-slate-100 border border-slate-200/80 rounded-md px-1.5 py-0.5 cursor-pointer shrink-0"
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
          </div>
        );
      })}
    </div>
  );
}
