import { useState, useId } from "react";
import { API_BASE_URL, createCompetition } from "../services/api";

export default function ProjectForm({
  isOpen,
  onClose,
  onAddProject,
  masterSkills = [],
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Software Development");
  const [organizer, setOrganizer] = useState("Puspresnas / Biro Inovasi");
  const [mode, setMode] = useState("Hybrid");
  const [locationName, setLocationName] = useState("Depok, Jawa Barat");
  const [deadline, setDeadline] = useState("2026-12-31");
  const [prizeInfo, setPrizeInfo] = useState("Total Hadiah Rp 30.000.000");
  const [selectedSkillIds, setSelectedSkillIds] = useState([1, 3, 5]);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const uid = useId();

  if (!isOpen) return null;

  const toggleSkillId = (id) => {
    setSelectedSkillIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || name.trim().length < 3) {
      setError("Nama project / kompetisi wajib diisi minimal 3 karakter!");
      return;
    }

    setIsSubmitting(true);
    setError("");

    const deadlineIso = deadline
      ? new Date(`${deadline}T23:59:59Z`).toISOString()
      : new Date(Date.now() + 14 * 86400000).toISOString();

    try {
      const created = await createCompetition({
        title: name.trim(),
        description:
          description.trim() ||
          `Proyek kolaborasi strategis & kompetisi kategori ${category} oleh ${organizer}.`,
        category,
        organizer: organizer.trim() || "Penyelenggara Nasional",
        mode,
        location_name: locationName.trim() || "Jakarta / Indonesia",
        latitude: -6.3686,
        longitude: 106.829,
        min_team_members: 2,
        max_team_members: 4,
        prize_info: prizeInfo.trim() || "Deliverables Sprint Kuartal",
        deadline: deadlineIso,
        required_skill_ids: selectedSkillIds,
      });

      if (onAddProject) {
        await onAddProject(created, true);
      }

      // Reset Form
      setName("");
      setDescription("");
      setCategory("Software Development");
      setMode("Hybrid");
      setError("");
      onClose();
    } catch (err) {
      setError(
        err.message ||
          "Gagal menyimpan project ke server API be-sobatpodium. Periksa koneksi backend."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/40 backdrop-blur-sm animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby={`${uid}-form-title`}
    >
      <div className="bg-surface w-full max-w-xl rounded-xl shadow-xl border border-border overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header Modal */}
        <div className="px-space-lg py-space-md bg-surface-container-low border-b border-border flex items-center justify-between shrink-0">
          <div className="flex items-center gap-space-sm">
            <div className="p-2 rounded-lg bg-primary-container text-on-primary">
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                add_box
              </span>
            </div>
            <div>
              <h2
                id={`${uid}-form-title`}
                className="font-title-md text-title-md font-bold text-on-surface"
              >
                Tambah Project / Kompetisi Baru (POST /api/v1/competitions)
              </h2>
              <p className="font-label-sm text-label-sm text-secondary">
                Menyimpan langsung ke database PostgreSQL be-sobatpodium
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form"
            className="p-1.5 rounded-lg text-secondary hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-xl" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Form Body */}
        <form
          method="POST"
          action={`${API_BASE_URL}/competitions`}
          onSubmit={handleSubmit}
          className="p-space-lg overflow-y-auto flex flex-col gap-space-md"
        >
          {error && (
            <div
              role="alert"
              className="p-space-sm rounded-lg bg-error-container text-on-error-container font-label-md text-label-md flex items-center gap-space-xs"
            >
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                error
              </span>
              <span>{error}</span>
            </div>
          )}

          {/* Nama Project / Kompetisi */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor={`${uid}-title`}
              className="font-title-sm text-title-sm text-on-surface"
            >
              Nama Project / Kompetisi <span className="text-priority-urgent">*</span>
            </label>
            <input
              id={`${uid}-title`}
              name="title"
              type="text"
              required
              minLength={3}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError("");
              }}
              onBlur={() => {
                if (name.length > 0 && name.trim().length < 3) {
                  setError("Nama project minimal terdiri dari 3 karakter.");
                }
              }}
              className="w-full px-space-sm py-2 rounded-lg bg-background border border-border text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary-container transition-all"
              placeholder="Contoh: GEMASTIK XX - Smart Gov Platform"
            />
          </div>

          {/* Deskripsi */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor={`${uid}-description`}
              className="font-title-sm text-title-sm text-on-surface"
            >
              Deskripsi Ruang Lingkup
            </label>
            <textarea
              id={`${uid}-description`}
              name="description"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-space-sm py-2 rounded-lg bg-background border border-border text-on-surface font-body-sm text-body-sm focus:outline-none focus:ring-2 focus:ring-primary-container transition-all"
              placeholder="Jelaskan objektif utama, deliverables, dan kebutuhan kolaborasi tim..."
            />
          </div>

          {/* Kategori & Penyelenggara */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
            <div className="flex flex-col gap-1">
              <label
                htmlFor={`${uid}-category`}
                className="font-title-sm text-title-sm text-on-surface"
              >
                Kategori Bidang
              </label>
              <select
                id={`${uid}-category`}
                name="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-space-sm py-2 rounded-lg bg-background border border-border text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary-container transition-all"
              >
                <option value="Software Development">Software Development</option>
                <option value="UI/UX Design">UI/UX Design</option>
                <option value="Hackathon">Hackathon</option>
                <option value="Business Case">Business Case</option>
                <option value="Data Science & AI">Data Science &amp; AI</option>
                <option value="Cyber Security">Cyber Security</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor={`${uid}-organizer`}
                className="font-title-sm text-title-sm text-on-surface"
              >
                Penyelenggara / Unit Biro
              </label>
              <input
                id={`${uid}-organizer`}
                name="organizer"
                type="text"
                value={organizer}
                onChange={(e) => setOrganizer(e.target.value)}
                className="w-full px-space-sm py-2 rounded-lg bg-background border border-border text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary-container transition-all"
                placeholder="Misal: Puspresnas Kemendikbudristek"
              />
            </div>
          </div>

          {/* Mode Pelaksanaan (3 opsi -> Radio buttons sesuai panduan Forms < 6 opsi) & Deadline */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
            <fieldset className="flex flex-col gap-1">
              <legend className="font-title-sm text-title-sm text-on-surface">
                Mode Pelaksanaan
              </legend>
              <div className="flex items-center gap-3 pt-1.5">
                {["Hybrid", "Offline", "Online"].map((m) => (
                  <label
                    key={m}
                    className="flex items-center gap-1.5 font-body-sm text-body-sm text-on-surface cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="mode"
                      value={m}
                      checked={mode === m}
                      onChange={() => setMode(m)}
                      className="accent-primary-container"
                    />
                    <span>{m}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="flex flex-col gap-1">
              <label
                htmlFor={`${uid}-deadline`}
                className="font-title-sm text-title-sm text-on-surface"
              >
                Tanggal Deadline <span className="text-priority-urgent">*</span>
              </label>
              <input
                id={`${uid}-deadline`}
                name="deadline"
                type="date"
                required
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-space-sm py-2 rounded-lg bg-background border border-border text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary-container transition-all"
              />
            </div>
          </div>

          {/* Lokasi & Hadiah / Target Milestone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
            <div className="flex flex-col gap-1">
              <label
                htmlFor={`${uid}-location`}
                className="font-title-sm text-title-sm text-on-surface"
              >
                Lokasi Pelaksanaan
              </label>
              <input
                id={`${uid}-location`}
                name="location_name"
                type="text"
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                className="w-full px-space-sm py-2 rounded-lg bg-background border border-border text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary-container transition-all"
                placeholder="Misal: Balairung UI, Depok"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor={`${uid}-prize`}
                className="font-title-sm text-title-sm text-on-surface"
              >
                Info Penghargaan / Deliverables
              </label>
              <input
                id={`${uid}-prize`}
                name="prize_info"
                type="text"
                value={prizeInfo}
                onChange={(e) => setPrizeInfo(e.target.value)}
                className="w-full px-space-sm py-2 rounded-lg bg-background border border-border text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary-container transition-all"
                placeholder="Misal: Total Hadiah Rp 45.000.000"
              />
            </div>
          </div>

          {/* Pilihan Required Skills (Multi-select checkboxes) */}
          {masterSkills.length > 0 && (
            <fieldset className="flex flex-col gap-1.5">
              <legend className="font-title-sm text-title-sm text-on-surface">
                Kebutuhan Skill Tim (/api/v1/master/skills)
              </legend>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-32 overflow-y-auto p-2 rounded-lg bg-surface-container-low/50 border border-border">
                {masterSkills.map((skill) => {
                  const checked = selectedSkillIds.includes(skill.id);
                  return (
                    <label
                      key={skill.id}
                      className="flex items-center gap-1.5 font-label-sm text-label-sm text-on-surface cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        name="required_skill_ids"
                        value={skill.id}
                        checked={checked}
                        onChange={() => toggleSkillId(skill.id)}
                        className="accent-primary-container rounded"
                      />
                      <span className="truncate">{skill.name}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          )}

          {/* Action Buttons */}
          <div className="mt-space-xs pt-space-md border-t border-border flex items-center justify-end gap-space-sm">
            <button
              type="button"
              onClick={onClose}
              className="px-space-md py-2 rounded-lg text-secondary hover:bg-surface-container-low hover:text-on-surface font-title-sm text-title-sm transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-space-xs px-space-md py-2 rounded-lg bg-primary-container text-on-primary font-title-sm text-title-sm shadow-sm hover:bg-primary transition-colors disabled:opacity-60 cursor-pointer"
            >
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                {isSubmitting ? "progress_activity" : "add"}
              </span>
              <span>
                {isSubmitting ? "Menyimpan ke API..." : "Simpan ke Database"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
