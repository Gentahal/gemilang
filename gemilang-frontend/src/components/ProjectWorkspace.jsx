import { useState, useMemo } from "react";
import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  Calendar,
  Sparkles,
  Check,
  Kanban,
  List,
  Loader2,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import {
  PROJECT_STATUSES,
  TASK_PRIORITIES,
  TASK_STATUSES,
  getDeadlineMeta,
  getProjectBarColor,
} from "../utils/projectUtils";
import { PriorityBadge } from "./ui/Badges";
import KanbanBoard from "./KanbanBoard";
import { fetchAiProjectSummary, generateAiTasks } from "../services/api";

export default function ProjectWorkspace({
  project,
  tasks = [],
  searchQuery = "",
  onBack,
  onUpdateProjectStatus,
  onEditProject,
  onDeleteProject,
  onOpenNewTask,
  onSelectTask,
  onMoveTask,
  onBulkAddTasks,
  onNotify,
}) {
  const [activeTab, setActiveTab] = useState("kanban"); // kanban | list | ai
  const [priorityFilter, setPriorityFilter] = useState("ALL");

  // AI Draft Generator state
  const [aiGoal, setAiGoal] = useState("");
  const [aiCount, setAiCount] = useState(5);
  const [aiDrafts, setAiDrafts] = useState([]);
  const [aiSource, setAiSource] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isAddingDrafts, setIsAddingDrafts] = useState(false);

  // AI Summary state
  const [summaryData, setSummaryData] = useState(null);
  const [isSummarizing, setIsSummarizing] = useState(false);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((t) => {
      const matchSearch =
        !q ||
        t.title?.toLowerCase().includes(q) ||
        t.description?.toLowerCase().includes(q) ||
        t.assignee?.toLowerCase().includes(q);
      const matchPriority =
        priorityFilter === "ALL" || t.priority === priorityFilter;
      return matchSearch && matchPriority;
    });
  }, [tasks, searchQuery, priorityFilter]);

  if (!project) return null;

  const doneCount = tasks.filter((t) => t.status === "Done").length;
  const progress =
    tasks.length > 0
      ? Math.round((doneCount / tasks.length) * 100)
      : project.status === "Completed"
        ? 100
        : 0;
  const deadline = getDeadlineMeta(
    project.deadline,
    project.status === "Completed"
  );

  const handleGenerateDrafts = async (e) => {
    e.preventDefault();
    setIsGenerating(true);
    try {
      const res = await generateAiTasks({
        projectId: project.id,
        projectName: project.name,
        projectDescription: project.description,
        goal: aiGoal.trim() || undefined,
        count: aiCount,
      });
      setAiSource(res.source);
      setAiDrafts(
        (res.tasks || []).map((t, idx) => ({
          ...t,
          _id: `${Date.now()}-${idx}`,
          selected: true,
        }))
      );
    } catch (err) {
      onNotify?.(err.message || "Gagal membuat draf tugas.", "error");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCommitDrafts = async () => {
    const selected = aiDrafts.filter((d) => d.selected && d.title.trim());
    if (selected.length === 0) return;
    setIsAddingDrafts(true);
    try {
      await onBulkAddTasks(
        project.id,
        selected.map((d) => ({
          title: d.title.trim(),
          description: d.description.trim(),
          priority: d.priority,
          status: "To Do",
        }))
      );
      setAiDrafts([]);
      setAiGoal("");
      setActiveTab("kanban");
    } catch (err) {
      onNotify?.(err.message || "Gagal menyimpan tugas dari draf.", "error");
    } finally {
      setIsAddingDrafts(false);
    }
  };

  const handleSummarize = async () => {
    setIsSummarizing(true);
    try {
      const res = await fetchAiProjectSummary(project.id);
      setSummaryData(res);
    } catch (err) {
      onNotify?.(err.message || "Gagal membuat ringkasan proyek.", "error");
    } finally {
      setIsSummarizing(false);
    }
  };

  const selectedDraftCount = aiDrafts.filter((d) => d.selected).length;

  return (
    <div className="flex flex-col gap-6">
      {/* Breadcrumb & Project Header */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-5 sm:p-6 shadow-card flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Proyek</span>
          </button>

          <div className="flex items-center gap-2">
            <label htmlFor="workspace-status" className="sr-only">
              Ubah status proyek
            </label>
            <select
              id="workspace-status"
              value={project.status}
              onChange={(e) =>
                onUpdateProjectStatus?.(project.id, e.target.value)
              }
              className="h-8 px-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800 hover:bg-slate-100 cursor-pointer"
            >
              {PROJECT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => onEditProject?.(project)}
              className="h-8 px-2.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Edit</span>
            </button>

            <button
              type="button"
              onClick={() => onDeleteProject?.(project)}
              aria-label="Hapus proyek"
              className="h-8 px-2.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-500 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 inline-flex items-center cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-2xl font-semibold tracking-[-0.02em] text-slate-900">
              {project.name}
            </h2>
            {project.description && (
              <p className="text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
                {project.description}
              </p>
            )}
            <div className="flex items-center gap-3 flex-wrap mt-3 text-xs text-slate-500">
              <span>PJ: {project.ownerName || project.ownerId || "Tim Gemilang"}</span>
              <span>·</span>
              <span
                className={`inline-flex items-center gap-1 ${
                  deadline.tone === "overdue"
                    ? "text-rose-600 font-medium"
                    : deadline.tone === "soon"
                      ? "text-amber-700 font-medium"
                      : ""
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                {deadline.label}
              </span>
              <span>·</span>
              <span className="tabular-nums">
                {doneCount} dari {tasks.length} tugas selesai
              </span>
            </div>
          </div>

          {/* Progress indicator */}
          <div className="w-full lg:w-56 shrink-0">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-500">Progres Proyek</span>
              <span className="font-semibold text-slate-900 tabular-nums">
                {progress}%
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${getProjectBarColor(
                  project.status
                )}`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Sub-navigation Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-xl bg-slate-200/60 self-start">
          {[
            { id: "kanban", label: "Kanban", icon: Kanban },
            { id: "list", label: "Daftar", icon: List },
            { id: "ai", label: "Asisten AI", icon: Sparkles },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                  isActive
                    ? "bg-white text-slate-900 shadow-card"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {activeTab !== "ai" && (
          <div className="flex items-center gap-2.5">
            <label htmlFor="task-priority-filter" className="sr-only">
              Filter prioritas
            </label>
            <select
              id="task-priority-filter"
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

            <button
              type="button"
              onClick={() => onOpenNewTask?.("To Do")}
              className="h-9 px-3.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Tugas</span>
            </button>
          </div>
        )}
      </div>

      {/* Tab Content */}
      {activeTab === "kanban" && (
        <KanbanBoard
          tasks={filteredTasks}
          onMoveTask={onMoveTask}
          onSelectTask={onSelectTask}
          onQuickAddTask={(colStatus) => onOpenNewTask?.(colStatus)}
        />
      )}

      {activeTab === "list" && (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-card overflow-hidden">
          {filteredTasks.length === 0 ? (
            <div className="py-12 px-6 text-center">
              <p className="text-sm font-medium text-slate-800">
                Belum ada tugas di proyek ini
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Tambahkan tugas baru atau buat draf otomatis di tab Asisten AI.
              </p>
              <button
                type="button"
                onClick={() => onOpenNewTask?.("To Do")}
                className="mt-4 h-9 px-4 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Tugas</span>
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredTasks.map((task) => {
                const isDone = task.status === "Done";
                const dl = getDeadlineMeta(task.dueDate, isDone);

                return (
                  <div
                    key={task.id}
                    className="px-4 sm:px-5 py-3.5 hover:bg-slate-50/70 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() =>
                          onMoveTask?.(task, isDone ? "To Do" : "Done")
                        }
                        aria-label={
                          isDone
                            ? `Tandai ${task.title} belum selesai`
                            : `Tandai ${task.title} selesai`
                        }
                        className={`mt-0.5 w-4.5 h-4.5 rounded-full border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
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
                        className="min-w-0 text-left cursor-pointer flex-1"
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
                        {task.description && (
                          <p className="text-xs text-slate-500 truncate mt-0.5">
                            {task.description}
                          </p>
                        )}
                      </button>
                    </div>

                    <div className="flex items-center gap-2.5 flex-wrap sm:shrink-0 pl-7 sm:pl-0">
                      <PriorityBadge priority={task.priority} />
                      {task.assignee && (
                        <span className="text-xs text-slate-500">
                          {task.assignee}
                        </span>
                      )}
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
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === "ai" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* AI Task Generator */}
          <section className="lg:col-span-7 bg-white rounded-xl border border-slate-200/80 p-5 sm:p-6 shadow-card flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  <span>Buat Draf Tugas AI</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Tinjau dan pilih draf sebelum disimpan ke papan proyek. Tidak
                  ada tugas yang otomatis disimpan tanpa persetujuan Anda.
                </p>
              </div>
              {aiSource && (
                <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[11px] font-medium text-slate-600 shrink-0">
                  {aiSource === "groq" ? "Groq LLM" : "Smart Planner"}
                </span>
              )}
            </div>

            <form onSubmit={handleGenerateDrafts} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="ai-goal-input"
                  className="text-xs font-medium text-slate-700"
                >
                  Tujuan atau fokus sprint (opsional)
                </label>
                <textarea
                  id="ai-goal-input"
                  rows={2}
                  value={aiGoal}
                  onChange={(e) => setAiGoal(e.target.value)}
                  placeholder={`Contoh: Selesaikan MVP ${project.name} termasuk autentikasi dan deployment`}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none resize-none"
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="ai-count"
                    className="text-xs text-slate-600"
                  >
                    Jumlah draf:
                  </label>
                  <select
                    id="ai-count"
                    value={aiCount}
                    onChange={(e) => setAiCount(Number(e.target.value))}
                    className="h-8 px-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-800"
                  >
                    {[3, 4, 5, 6].map((n) => (
                      <option key={n} value={n}>
                        {n} tugas
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={isGenerating}
                  className="h-9 px-4 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 disabled:opacity-60 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {isGenerating ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span>{isGenerating ? "Menyusun..." : "Buat Draf Tugas"}</span>
                </button>
              </div>
            </form>

            {/* Draft Review List */}
            {aiDrafts.length > 0 && (
              <div className="pt-4 border-t border-slate-100 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">
                    Draf AI ({selectedDraftCount} dipilih)
                  </span>
                  <button
                    type="button"
                    onClick={() => setAiDrafts([])}
                    className="text-xs text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    Bersihkan
                  </button>
                </div>

                <div className="flex flex-col gap-2">
                  {aiDrafts.map((draft) => (
                    <label
                      key={draft._id}
                      className={`p-3 rounded-xl border transition-colors flex items-start gap-3 cursor-pointer ${
                        draft.selected
                          ? "bg-indigo-50/40 border-indigo-200"
                          : "bg-white border-slate-200 opacity-60"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={draft.selected}
                        onChange={() =>
                          setAiDrafts((prev) =>
                            prev.map((d) =>
                              d._id === draft._id
                                ? { ...d, selected: !d.selected }
                                : d
                            )
                          )
                        }
                        className="mt-1 accent-indigo-600 rounded"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-900">
                            {draft.title}
                          </span>
                          <PriorityBadge priority={draft.priority} />
                        </div>
                        {draft.description && (
                          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                            {draft.description}
                          </p>
                        )}
                      </div>
                    </label>
                  ))}
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    disabled={selectedDraftCount === 0 || isAddingDrafts}
                    onClick={handleCommitDrafts}
                    className="h-9 px-4 rounded-lg bg-indigo-600 text-white text-xs font-medium hover:bg-indigo-700 disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {isAddingDrafts ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Plus className="w-3.5 h-3.5" />
                    )}
                    <span>
                      Tambahkan {selectedDraftCount} Tugas ke Proyek
                    </span>
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* AI Project Summary */}
          <section className="lg:col-span-5 bg-white rounded-xl border border-slate-200/80 p-5 sm:p-6 shadow-card flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Ringkasan Kondisi Proyek
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Analisis cepat progres, tenggat, dan rekomendasi tindak lanjut
                  dari data tugas saat ini.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSummarize}
              disabled={isSummarizing}
              className="h-9 px-4 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-800 inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {isSummarizing ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              )}
              <span>
                {isSummarizing ? "Menganalisis..." : "Ringkas Proyek Sekarang"}
              </span>
            </button>

            {summaryData && (
              <div className="pt-3 border-t border-slate-100 flex flex-col gap-3.5">
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                      summaryData.healthStatus === "on-track"
                        ? "bg-emerald-50 text-emerald-700"
                        : summaryData.healthStatus === "attention"
                          ? "bg-amber-50 text-amber-800"
                          : "bg-rose-50 text-rose-700"
                    }`}
                  >
                    {summaryData.healthStatus === "on-track" ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5" />
                    )}
                    {summaryData.healthStatus === "on-track"
                      ? "Terkendali"
                      : summaryData.healthStatus === "attention"
                        ? "Perlu Perhatian"
                        : "Berisiko Terlambat"}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[11px] font-medium text-slate-600">
                    {summaryData.source === "groq" ? "Groq LLM" : "Smart Planner"}
                  </span>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed">
                  {summaryData.summary}
                </p>

                {summaryData.highlights?.length > 0 && (
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                      Sorotan Utama
                    </p>
                    <ul className="space-y-1 text-xs text-slate-600 list-disc pl-4">
                      {summaryData.highlights.map((h, i) => (
                        <li key={i}>{h}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {summaryData.recommendations?.length > 0 && (
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                      Rekomendasi
                    </p>
                    <ul className="space-y-1 text-xs text-slate-600 list-disc pl-4">
                      {summaryData.recommendations.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
