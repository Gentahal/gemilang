import { useState, useId } from "react";
import Modal from "./ui/Modal";
import { PROJECT_STATUSES, toDateInputValue } from "../utils/projectUtils";

export default function ProjectModal({
  isOpen,
  project = null,
  defaultOwner = "",
  onClose,
  onSubmit,
}) {
  const isEditing = Boolean(project);
  const [name, setName] = useState(project?.name || "");
  const [description, setDescription] = useState(project?.description || "");
  const [status, setStatus] = useState(project?.status || "Planning");
  const [deadline, setDeadline] = useState(toDateInputValue(project?.deadline));
  const [ownerName, setOwnerName] = useState(
    project?.ownerName || defaultOwner || ""
  );
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const uid = useId();

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 3) {
      setError("Nama proyek minimal 3 karakter.");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      await onSubmit({
        name: trimmed,
        description: description.trim(),
        status,
        deadline: deadline
          ? new Date(`${deadline}T23:59:59.000Z`).toISOString()
          : null,
        ownerName: ownerName.trim() || defaultOwner || "Tim Gemilang",
      });
      onClose?.();
    } catch (err) {
      setError(err.message || "Gagal menyimpan proyek.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Edit Proyek" : "Proyek Baru"}
      subtitle={
        isEditing
          ? "Perbarui detail, status, atau tenggat proyek."
          : "Buat ruang kerja proyek baru untuk mulai mengelola tugas."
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

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`${uid}-name`}
            className="text-xs font-medium text-slate-700"
          >
            Nama Proyek <span className="text-rose-500">*</span>
          </label>
          <input
            id={`${uid}-name`}
            type="text"
            required
            autoFocus
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError("");
            }}
            placeholder="Contoh: Redesign Portal Layanan Akademik"
            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`${uid}-desc`}
            className="text-xs font-medium text-slate-700"
          >
            Deskripsi Singkat
          </label>
          <textarea
            id={`${uid}-desc`}
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Tujuan utama, ruang lingkup, atau hasil akhir yang ingin dicapai..."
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
              {PROJECT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={`${uid}-deadline`}
              className="text-xs font-medium text-slate-700"
            >
              Tenggat Waktu
            </label>
            <input
              id={`${uid}-deadline`}
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`${uid}-owner`}
            className="text-xs font-medium text-slate-700"
          >
            Penanggung Jawab
          </label>
          <input
            id={`${uid}-owner`}
            type="text"
            value={ownerName}
            onChange={(e) => setOwnerName(e.target.value)}
            placeholder="Nama Project Manager atau tim"
            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="pt-3 mt-1 border-t border-slate-100 flex items-center justify-end gap-2.5">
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
                : "Buat Proyek"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
