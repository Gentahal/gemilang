import { useState, useId } from "react";
import { Trash2 } from "lucide-react";
import Modal from "./ui/Modal";
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  toDateInputValue,
} from "../utils/projectUtils";

export default function TaskModal({
  isOpen,
  task = null,
  projects = [],
  defaultProjectId = "",
  defaultStatus = "To Do",
  workspaceUsers = [],
  onClose,
  onSubmit,
  onRequestDelete,
}) {
  const isEditing = Boolean(task);
  const [projectId, setProjectId] = useState(
    task?.projectId || defaultProjectId || projects[0]?.id || ""
  );
  const [title, setTitle] = useState(task?.title || "");
  const [description, setDescription] = useState(task?.description || "");
  const [status, setStatus] = useState(task?.status || defaultStatus);
  const [priority, setPriority] = useState(task?.priority || "Medium");
  const [assignee, setAssignee] = useState(task?.assignee || "");
  const [dueDate, setDueDate] = useState(toDateInputValue(task?.dueDate));
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const uid = useId();

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Judul tugas wajib diisi.");
      return;
    }
    if (!isEditing && !projectId) {
      setError("Pilih proyek tujuan terlebih dahulu.");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      await onSubmit(
        {
          title: title.trim(),
          description: description.trim(),
          status,
          priority,
          assignee: assignee.trim(),
          dueDate: dueDate
            ? new Date(`${dueDate}T23:59:59.000Z`).toISOString()
            : null,
        },
        projectId
      );
      onClose?.();
    } catch (err) {
      setError(err.message || "Gagal menyimpan tugas.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Detail Tugas" : "Tugas Baru"}
      subtitle={
        isEditing
          ? "Edit detail, prioritas, assignee, atau status tugas."
          : "Tambahkan tugas baru ke papan proyek."
      }
    >
      <form onSubmit={handleFormSubmit} className="flex flex-col gap-4">
        {error && (
          <div
            role="alert"
            className="px-3.5 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium"
          >
            {error}
          </div>
        )}

        {!isEditing && !defaultProjectId && projects.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={`${uid}-project`}
              className="text-xs font-medium text-slate-700"
            >
              Proyek <span className="text-rose-500">*</span>
            </label>
            <select
              id={`${uid}-project`}
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`${uid}-title`}
            className="text-xs font-medium text-slate-700"
          >
            Judul Tugas <span className="text-rose-500">*</span>
          </label>
          <input
            id={`${uid}-title`}
            type="text"
            required
            autoFocus
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError("");
            }}
            placeholder="Contoh: Integrasi autentikasi JWT di halaman profil"
            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`${uid}-desc`}
            className="text-xs font-medium text-slate-700"
          >
            Deskripsi
          </label>
          <textarea
            id={`${uid}-desc`}
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Catatan teknis, kriteria selesai, atau referensi singkat..."
            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none resize-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={`${uid}-status`}
              className="text-xs font-medium text-slate-700"
            >
              Status
            </label>
            <select
              id={`${uid}-status`}
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              {TASK_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={`${uid}-priority`}
              className="text-xs font-medium text-slate-700"
            >
              Prioritas
            </label>
            <select
              id={`${uid}-priority`}
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              {TASK_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={`${uid}-assignee`}
              className="text-xs font-medium text-slate-700"
            >
              Ditugaskan ke
            </label>
            <input
              id={`${uid}-assignee`}
              type="text"
              list={`${uid}-users`}
              value={assignee}
              onChange={(e) => setAssignee(e.target.value)}
              placeholder="Nama anggota tim"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
            />
            {workspaceUsers.length > 0 && (
              <datalist id={`${uid}-users`}>
                {workspaceUsers.map((u) => (
                  <option key={u.id} value={u.name} />
                ))}
              </datalist>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={`${uid}-due`}
              className="text-xs font-medium text-slate-700"
            >
              Tenggat
            </label>
            <input
              id={`${uid}-due`}
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="pt-3 mt-1 border-t border-slate-100 flex items-center justify-between gap-2.5">
          <div>
            {isEditing && onRequestDelete && (
              <button
                type="button"
                onClick={() => onRequestDelete(task)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus Tugas</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {isSubmitting
                ? "Menyimpan..."
                : isEditing
                  ? "Simpan Perubahan"
                  : "Tambah Tugas"}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
