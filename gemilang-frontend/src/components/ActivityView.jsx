import { useState, useMemo } from "react";
import { Clock } from "lucide-react";
import { formatRelativeTime } from "../utils/projectUtils";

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

export default function ActivityView({ activities = [], projects = [] }) {
  const [projectFilter, setProjectFilter] = useState("ALL");

  const filtered = useMemo(() => {
    if (projectFilter === "ALL") return activities;
    return activities.filter((a) => a.projectId === projectFilter);
  }, [activities, projectFilter]);

  return (
    <div className="flex flex-col gap-5 max-w-3xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-slate-900">
            Aktivitas
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Riwayat perubahan proyek dan tugas secara kronologis.
          </p>
        </div>

        <select
          aria-label="Filter aktivitas berdasarkan proyek"
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
          className="h-9 px-3 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700 self-start sm:self-auto cursor-pointer"
        >
          <option value="ALL">Semua Proyek</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-xl border border-slate-200/80 shadow-card overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-14 px-6 text-center flex flex-col items-center">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mb-2.5">
              <Clock className="w-5 h-5" />
            </div>
            <p className="text-sm font-medium text-slate-800">
              Belum ada aktivitas
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Setiap pembuatan proyek atau pemindahan tugas di Kanban akan
              tercatat di sini.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="px-5 py-4 flex items-start justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="text-sm text-slate-700 leading-snug">
                    <span className="font-semibold text-slate-900">
                      {item.actor}
                    </span>{" "}
                    {ACTION_LABELS[item.action] || item.action}{" "}
                    <span className="font-semibold text-slate-900">
                      {item.target}
                    </span>
                  </p>
                  <div className="flex items-center gap-2 mt-1 text-xs text-slate-400 flex-wrap">
                    {item.detail && <span>{item.detail}</span>}
                    {item.project?.name && (
                      <>
                        {item.detail && <span>·</span>}
                        <span className="text-slate-500 font-medium">
                          {item.project.name}
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <span className="text-xs text-slate-400 shrink-0 tabular-nums">
                  {formatRelativeTime(item.createdAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
