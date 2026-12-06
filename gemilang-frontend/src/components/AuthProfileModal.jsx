import { useState, useId } from "react";
import {
  API_BASE_URL,
  DEMO_ACCOUNTS,
  SUPABASE_CONFIG,
  loginUser,
  registerUser,
  logoutUser,
  updateMyProfile,
  uploadMyAvatar,
  addMyExperience,
  deleteMyExperience,
} from "../services/api";

export default function AuthProfileModal({
  isOpen,
  onClose,
  currentUser,
  onSessionUpdated,
}) {
  const [activeTab, setActiveTab] = useState(currentUser ? "profile" : "login");
  const [email, setEmail] = useState(currentUser?.email || "ucup@sobatpodium.id");
  const [password, setPassword] = useState("password123");
  const [showPassword, setShowPassword] = useState(false);

  // Register fields
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regInstitution, setRegInstitution] = useState("");
  const [regMajor, setRegMajor] = useState("");

  // Profile edit fields
  const [editName, setEditName] = useState(currentUser?.full_name || "");
  const [editInstitution, setEditInstitution] = useState(
    currentUser?.institution || ""
  );
  const [editMajor, setEditMajor] = useState(currentUser?.major || "");
  const [editLocation, setEditLocation] = useState(
    currentUser?.location_name || ""
  );
  const [editBio, setEditBio] = useState(currentUser?.bio || "");

  // New Experience fields
  const [expTitle, setExpTitle] = useState("");
  const [expOrganizer, setExpOrganizer] = useState("");
  const [expAchievement, setExpAchievement] = useState("");

  const [fieldError, setFieldError] = useState("");
  const [statusMsg, setStatusMsg] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const uid = useId();

  if (!isOpen) return null;

  const handleQuickDemoLogin = async (account) => {
    setIsSubmitting(true);
    setStatusMsg(null);
    setFieldError("");
    try {
      const data = await loginUser(account.email, account.password);
      setEditName(data.user?.full_name || "");
      setEditInstitution(data.user?.institution || "");
      setEditMajor(data.user?.major || "");
      setEditLocation(data.user?.location_name || "");
      setEditBio(data.user?.bio || "");
      setStatusMsg({
        type: "success",
        text: `Berhasil beralih ke akun ${data.user?.full_name} (${account.email}).`,
      });
      if (onSessionUpdated) await onSessionUpdated(data.user);
      setActiveTab("profile");
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err.message || "Gagal login ke akun demo.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg(null);

    if (!email.trim() || !email.includes("@")) {
      setFieldError("Masukkan alamat email yang valid.");
      return;
    }
    if (!password) {
      setFieldError("Password wajib diisi.");
      return;
    }

    setIsSubmitting(true);
    try {
      const data = await loginUser(email.trim(), password);
      setStatusMsg({
        type: "success",
        text: `Selamat datang kembali, ${data.user?.full_name}!`,
      });
      if (onSessionUpdated) await onSessionUpdated(data.user);
      setActiveTab("profile");
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err.message || "Gagal melakukan autentikasi.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg(null);

    if (regName.trim().length < 2) {
      setFieldError("Nama lengkap minimal terdiri dari 2 karakter.");
      return;
    }
    if (!regEmail.trim().includes("@")) {
      setFieldError("Format email tidak valid.");
      return;
    }
    if (regPassword.length < 6) {
      setFieldError("Password minimal terdiri dari 6 karakter.");
      return;
    }

    setIsSubmitting(true);
    try {
      const data = await registerUser({
        full_name: regName.trim(),
        email: regEmail.trim(),
        password: regPassword,
        institution: regInstitution.trim() || "Universitas Indonesia",
        major: regMajor.trim() || "Ilmu Komputer",
      });
      setStatusMsg({
        type: "success",
        text: `Akun ${data.user?.full_name} berhasil didaftarkan & login otomatis!`,
      });
      if (onSessionUpdated) await onSessionUpdated(data.user);
      setActiveTab("profile");
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err.message || "Registrasi gagal.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatusMsg(null);
    try {
      const updated = await updateMyProfile({
        full_name: editName.trim() || currentUser?.full_name,
        institution: editInstitution.trim() || currentUser?.institution,
        major: editMajor.trim() || currentUser?.major,
        location_name: editLocation.trim() || currentUser?.location_name,
        bio: editBio.trim() || currentUser?.bio,
      });
      setStatusMsg({
        type: "success",
        text: "Profil berhasil diperbarui di PostgreSQL (PUT /api/v1/profile/me).",
      });
      if (onSessionUpdated) await onSessionUpdated(updated);
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err.message || "Gagal memperbarui profil.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsSubmitting(true);
    setStatusMsg(null);
    try {
      const updated = await uploadMyAvatar(file);
      setStatusMsg({
        type: "success",
        text: `Foto profil berhasil diunggah ke Supabase Storage bucket "${SUPABASE_CONFIG.avatarBucket}"!`,
      });
      if (onSessionUpdated) await onSessionUpdated(updated);
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err.message || "Gagal mengunggah foto profil.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddExperience = async (e) => {
    e.preventDefault();
    if (!expTitle.trim()) return;
    setIsSubmitting(true);
    setStatusMsg(null);
    try {
      await addMyExperience({
        title: expTitle.trim(),
        organizer: expOrganizer.trim() || "Penyelenggara Nasional",
        achievement: expAchievement.trim() || "Finalis",
        year: 2025,
      });
      setExpTitle("");
      setExpOrganizer("");
      setExpAchievement("");
      setStatusMsg({
        type: "success",
        text: "Pengalaman berhasil ditambahkan (POST /api/v1/profile/me/experiences).",
      });
      if (onSessionUpdated) await onSessionUpdated();
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err.message || "Gagal menambah pengalaman.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteExperience = async (id) => {
    setIsSubmitting(true);
    try {
      await deleteMyExperience(id);
      if (onSessionUpdated) await onSessionUpdated();
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err.message || "Gagal menghapus pengalaman.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => {
    setIsSubmitting(true);
    await logoutUser();
    setIsSubmitting(false);
    setActiveTab("login");
    if (onSessionUpdated) await onSessionUpdated(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/40 backdrop-blur-sm animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby={`${uid}-modal-title`}
    >
      <div className="bg-surface w-full max-w-2xl rounded-xl shadow-xl border border-border overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-space-lg py-space-md bg-surface-container-low border-b border-border flex items-center justify-between shrink-0">
          <div className="flex items-center gap-space-sm">
            <div className="p-2 rounded-lg bg-primary-container text-on-primary">
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                shield_person
              </span>
            </div>
            <div>
              <h2
                id={`${uid}-modal-title`}
                className="font-title-md text-title-md font-bold text-on-surface"
              >
                Sesi Autentikasi JWT &amp; Profil API (be-sobatpodium)
              </h2>
              <p className="font-label-sm text-label-sm text-secondary">
                Endpoint: {API_BASE_URL} • Storage: Supabase ({SUPABASE_CONFIG.avatarBucket})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="p-1.5 rounded-lg text-secondary hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-xl" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-space-lg pt-space-sm bg-surface-container-low/50 border-b border-border flex items-center gap-space-xs shrink-0">
          {[
            { id: "profile", label: "Profil & Supabase Avatar", icon: "account_circle" },
            { id: "login", label: "Login / Ganti Akun", icon: "login" },
            { id: "register", label: "Registrasi Baru", icon: "person_add" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setFieldError("");
                setStatusMsg(null);
              }}
              className={`px-space-md py-2 rounded-t-lg font-title-sm text-title-sm flex items-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? "border-primary-container text-primary-container font-bold bg-surface"
                  : "border-transparent text-secondary hover:text-on-surface"
              }`}
            >
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                {tab.icon}
              </span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="p-space-lg overflow-y-auto flex flex-col gap-space-md">
          {statusMsg && (
            <div
              role={statusMsg.type === "error" ? "alert" : "status"}
              aria-live="polite"
              className={`p-space-sm rounded-lg font-body-sm text-body-sm flex items-center justify-between gap-space-sm ${
                statusMsg.type === "error"
                  ? "bg-error-container text-on-error-container"
                  : "bg-status-done/15 text-on-surface border border-status-done/30"
              }`}
            >
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-base" aria-hidden="true">
                  {statusMsg.type === "error" ? "error" : "check_circle"}
                </span>
                <span>{statusMsg.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setStatusMsg(null)}
                aria-label="Tutup notifikasi"
                className="text-secondary hover:text-on-surface"
              >
                <span className="material-symbols-outlined text-sm" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
          )}

          {/* Quick Demo Switcher */}
          <div className="p-space-sm rounded-xl bg-surface-container-low border border-border/70 flex flex-col gap-space-xs">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-semibold">
              Beralih Cepat Akun Seed Database (POST /api/v1/auth/login)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map((acc) => {
                const isCurrent =
                  currentUser?.email?.toLowerCase() === acc.email.toLowerCase();
                return (
                  <button
                    key={acc.email}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleQuickDemoLogin(acc)}
                    className={`p-2 rounded-lg border text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${
                      isCurrent
                        ? "border-primary-container bg-primary-container/10 text-on-surface"
                        : "border-border bg-surface hover:bg-surface-container-low text-on-surface"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-title-sm text-title-sm font-semibold truncate flex items-center gap-1">
                        <span>{acc.name}</span>
                        {isCurrent && (
                          <span className="px-1.5 py-0.5 rounded bg-status-done/20 text-status-done font-label-sm text-[10px]">
                            Aktif
                          </span>
                        )}
                      </div>
                      <div className="font-label-sm text-label-sm text-secondary truncate">
                        {acc.institution} • {acc.email}
                      </div>
                    </div>
                    <span
                      className="material-symbols-outlined text-primary-container text-base shrink-0"
                      aria-hidden="true"
                    >
                      swap_horiz
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {activeTab === "login" && (
            <form
              method="POST"
              action={`${API_BASE_URL}/auth/login`}
              onSubmit={handleLoginSubmit}
              className="flex flex-col gap-space-md"
            >
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="email"
                  className="font-title-sm text-title-sm text-on-surface"
                >
                  Alamat Email <span className="text-priority-urgent">*</span>
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="username"
                  spellCheck={false}
                  autoCorrect="off"
                  autoCapitalize="off"
                  enterKeyHint="next"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldError) setFieldError("");
                  }}
                  onBlur={() => {
                    if (email.length > 0 && !email.includes("@")) {
                      setFieldError("Masukkan format email yang valid.");
                    }
                  }}
                  className="w-full px-space-sm py-2.5 rounded-lg bg-background border border-border text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary-container"
                  placeholder="ucup@sobatpodium.id"
                />
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="current-password"
                    className="font-title-sm text-title-sm text-on-surface"
                  >
                    Password <span className="text-priority-urgent">*</span>
                  </label>
                  <button
                    type="button"
                    aria-pressed={showPassword}
                    aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="font-label-sm text-label-sm text-primary-container hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-xs" aria-hidden="true">
                      {showPassword ? "visibility_off" : "visibility"}
                    </span>
                    <span>{showPassword ? "Sembunyikan" : "Tampilkan"}</span>
                  </button>
                </div>
                <input
                  id="current-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  enterKeyHint="done"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldError) setFieldError("");
                  }}
                  className="w-full px-space-sm py-2.5 rounded-lg bg-background border border-border text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary-container"
                />
              </div>

              {fieldError && (
                <p
                  role="alert"
                  className="font-label-sm text-label-sm text-priority-urgent flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-xs" aria-hidden="true">
                    error
                  </span>
                  {fieldError}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="py-2.5 px-space-md rounded-lg bg-primary-container text-on-primary font-title-sm text-title-sm shadow-sm hover:bg-primary transition-colors disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting ? "Memproses Login..." : "Masuk ke Akun (Sign In)"}
              </button>
            </form>
          )}

          {activeTab === "register" && (
            <form
              method="POST"
              action={`${API_BASE_URL}/auth/register`}
              onSubmit={handleRegisterSubmit}
              className="flex flex-col gap-space-sm"
            >
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="reg-full-name"
                  className="font-title-sm text-title-sm text-on-surface"
                >
                  Nama Lengkap <span className="text-priority-urgent">*</span>
                </label>
                <input
                  id="reg-full-name"
                  name="full_name"
                  type="text"
                  required
                  autoComplete="name"
                  value={regName}
                  onChange={(e) => {
                    setRegName(e.target.value);
                    if (fieldError) setFieldError("");
                  }}
                  onBlur={() => {
                    if (regName.length > 0 && regName.trim().length < 2) {
                      setFieldError("Nama lengkap minimal 2 karakter.");
                    }
                  }}
                  placeholder="Contoh: Budi Santoso"
                  className="w-full px-space-sm py-2 rounded-lg bg-background border border-border text-on-surface font-body-md text-body-md"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="reg-email"
                    className="font-title-sm text-title-sm text-on-surface"
                  >
                    Email <span className="text-priority-urgent">*</span>
                  </label>
                  <input
                    id="reg-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="username"
                    spellCheck={false}
                    autoCorrect="off"
                    autoCapitalize="off"
                    value={regEmail}
                    onChange={(e) => {
                      setRegEmail(e.target.value);
                      if (fieldError) setFieldError("");
                    }}
                    placeholder="budi@sobatpodium.id"
                    className="w-full px-space-sm py-2 rounded-lg bg-background border border-border text-on-surface font-body-md text-body-md"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="new-password"
                    className="font-title-sm text-title-sm text-on-surface"
                  >
                    Password Baru (Min. 6 karakter) <span className="text-priority-urgent">*</span>
                  </label>
                  <input
                    id="new-password"
                    name="password"
                    type="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={regPassword}
                    onChange={(e) => {
                      setRegPassword(e.target.value);
                      if (fieldError) setFieldError("");
                    }}
                    onBlur={() => {
                      if (regPassword.length > 0 && regPassword.length < 6) {
                        setFieldError("Password minimal terdiri dari 6 karakter.");
                      }
                    }}
                    placeholder="Minimal 6 karakter"
                    className="w-full px-space-sm py-2 rounded-lg bg-background border border-border text-on-surface font-body-md text-body-md"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="reg-institution"
                    className="font-title-sm text-title-sm text-on-surface"
                  >
                    Institusi / Kampus
                  </label>
                  <input
                    id="reg-institution"
                    name="institution"
                    type="text"
                    autoComplete="organization"
                    value={regInstitution}
                    onChange={(e) => setRegInstitution(e.target.value)}
                    placeholder="Contoh: Universitas Indonesia"
                    className="w-full px-space-sm py-2 rounded-lg bg-background border border-border text-on-surface font-body-md text-body-md"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="reg-major"
                    className="font-title-sm text-title-sm text-on-surface"
                  >
                    Program Studi / Divisi
                  </label>
                  <input
                    id="reg-major"
                    name="major"
                    type="text"
                    value={regMajor}
                    onChange={(e) => setRegMajor(e.target.value)}
                    placeholder="Contoh: Ilmu Komputer"
                    className="w-full px-space-sm py-2 rounded-lg bg-background border border-border text-on-surface font-body-md text-body-md"
                  />
                </div>
              </div>

              {fieldError && (
                <p
                  role="alert"
                  className="font-label-sm text-label-sm text-priority-urgent flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-xs" aria-hidden="true">
                    error
                  </span>
                  {fieldError}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-1 py-2.5 px-space-md rounded-lg bg-primary-container text-on-primary font-title-sm text-title-sm shadow-sm hover:bg-primary transition-colors disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting ? "Mendaftarkan..." : "Daftar Akun Baru (Sign Up)"}
              </button>
            </form>
          )}

          {activeTab === "profile" && currentUser && (
            <div className="flex flex-col gap-space-md">
              {/* Avatar + Summary */}
              <div className="p-space-md rounded-xl bg-surface-container-low flex flex-col sm:flex-row items-start sm:items-center justify-between gap-space-md">
                <div className="flex items-center gap-space-md">
                  <img
                    src={
                      currentUser.avatar_url ||
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(
                        currentUser.full_name || "User"
                      )}&background=2563EB&color=fff`
                    }
                    alt={currentUser.full_name}
                    className="w-16 h-16 rounded-full object-cover ring-2 ring-primary-container"
                  />
                  <div>
                    <h3 className="font-title-md text-title-md font-bold text-on-surface">
                      {currentUser.full_name}
                    </h3>
                    <p className="font-body-sm text-body-sm text-secondary">
                      {currentUser.institution || "Institusi belum diatur"} •{" "}
                      {currentUser.major || "Member"}
                    </p>
                    <p className="font-label-sm text-label-sm text-primary-container mt-0.5">
                      {currentUser.email} • {currentUser.location_name || "Indonesia"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <label
                    htmlFor={`${uid}-avatar-upload`}
                    className="px-space-sm py-1.5 rounded-lg bg-primary-container text-on-primary font-label-md text-label-md cursor-pointer hover:bg-primary transition-colors flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-sm" aria-hidden="true">
                      cloud_upload
                    </span>
                    <span>Upload Avatar (Supabase)</span>
                  </label>
                  <input
                    id={`${uid}-avatar-upload`}
                    name="avatar"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleAvatarChange}
                    className="sr-only"
                  />
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="px-space-sm py-1.5 rounded-lg border border-border text-priority-urgent hover:bg-error-container/40 font-label-md text-label-md cursor-pointer"
                  >
                    Logout
                  </button>
                </div>
              </div>

              {/* Skills & Interests Badges */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
                <div className="p-space-sm rounded-lg border border-border bg-background/50">
                  <span className="font-label-sm text-label-sm text-secondary font-semibold uppercase">
                    Skills ({currentUser.skills?.length || 0})
                  </span>
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {(currentUser.skills || []).map((s) => (
                      <span
                        key={s.id}
                        className="px-2 py-0.5 rounded-full bg-primary-container/10 text-primary-container font-label-sm text-label-sm font-medium"
                      >
                        {s.name} ({s.proficiency})
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-space-sm rounded-lg border border-border bg-background/50">
                  <span className="font-label-sm text-label-sm text-secondary font-semibold uppercase">
                    Minat Kompetisi ({currentUser.interests?.length || 0})
                  </span>
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {(currentUser.interests || []).map((i) => (
                      <span
                        key={i.id}
                        className="px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface font-label-sm text-label-sm"
                      >
                        {i.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Update Profile Form */}
              <form
                method="POST"
                action={`${API_BASE_URL}/profile/me`}
                onSubmit={handleProfileSave}
                className="p-space-md rounded-xl border border-border flex flex-col gap-space-sm"
              >
                <span className="font-title-sm text-title-sm font-bold text-on-surface">
                  Update Profil Pengguna (PUT /api/v1/profile/me)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor={`${uid}-edit-name`}
                      className="font-label-md text-label-md text-on-surface"
                    >
                      Nama Lengkap
                    </label>
                    <input
                      id={`${uid}-edit-name`}
                      name="full_name"
                      type="text"
                      autoComplete="name"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      placeholder={currentUser.full_name}
                      className="px-space-sm py-1.5 rounded-lg bg-background border border-border text-on-surface font-body-sm text-body-sm"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor={`${uid}-edit-inst`}
                      className="font-label-md text-label-md text-on-surface"
                    >
                      Institusi
                    </label>
                    <input
                      id={`${uid}-edit-inst`}
                      name="institution"
                      type="text"
                      autoComplete="organization"
                      value={editInstitution}
                      onChange={(e) => setEditInstitution(e.target.value)}
                      placeholder={currentUser.institution || "Universitas"}
                      className="px-space-sm py-1.5 rounded-lg bg-background border border-border text-on-surface font-body-sm text-body-sm"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor={`${uid}-edit-major`}
                      className="font-label-md text-label-md text-on-surface"
                    >
                      Jurusan / Spesialisasi
                    </label>
                    <input
                      id={`${uid}-edit-major`}
                      name="major"
                      type="text"
                      value={editMajor}
                      onChange={(e) => setEditMajor(e.target.value)}
                      placeholder={currentUser.major || "Ilmu Komputer"}
                      className="px-space-sm py-1.5 rounded-lg bg-background border border-border text-on-surface font-body-sm text-body-sm"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor={`${uid}-edit-loc`}
                      className="font-label-md text-label-md text-on-surface"
                    >
                      Domisili / Lokasi
                    </label>
                    <input
                      id={`${uid}-edit-loc`}
                      name="location_name"
                      type="text"
                      value={editLocation}
                      onChange={(e) => setEditLocation(e.target.value)}
                      placeholder={currentUser.location_name || "Depok, Jawa Barat"}
                      className="px-space-sm py-1.5 rounded-lg bg-background border border-border text-on-surface font-body-sm text-body-sm"
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor={`${uid}-edit-bio`}
                    className="font-label-md text-label-md text-on-surface"
                  >
                    Bio Singkat
                  </label>
                  <textarea
                    id={`${uid}-edit-bio`}
                    name="bio"
                    rows={2}
                    value={editBio}
                    onChange={(e) => setEditBio(e.target.value)}
                    placeholder={currentUser.bio || "Deskripsi fokus kolaborasi..."}
                    className="px-space-sm py-1.5 rounded-lg bg-background border border-border text-on-surface font-body-sm text-body-sm"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-space-md py-1.5 rounded-lg bg-primary-container text-on-primary font-label-md text-label-md hover:bg-primary transition-colors cursor-pointer"
                  >
                    Simpan Perubahan Profil
                  </button>
                </div>
              </form>

              {/* Experiences List & Add */}
              <div className="p-space-md rounded-xl border border-border flex flex-col gap-space-sm">
                <span className="font-title-sm text-title-sm font-bold text-on-surface">
                  Portofolio &amp; Pengalaman Kompetisi ({currentUser.experiences?.length || 0})
                </span>
                {(currentUser.experiences || []).map((exp) => (
                  <div
                    key={exp.id}
                    className="p-2 rounded-lg bg-surface-container-low flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-title-sm text-title-sm font-semibold text-on-surface">
                        {exp.title} ({exp.year || "-"}) —{" "}
                        <span className="text-status-done">{exp.achievement}</span>
                      </div>
                      <div className="font-label-sm text-label-sm text-secondary">
                        {exp.organizer} • {exp.description}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteExperience(exp.id)}
                      aria-label={`Hapus pengalaman ${exp.title}`}
                      className="p-1 text-secondary hover:text-priority-urgent cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-sm" aria-hidden="true">
                        delete
                      </span>
                    </button>
                  </div>
                ))}

                <form
                  method="POST"
                  action={`${API_BASE_URL}/profile/me/experiences`}
                  onSubmit={handleAddExperience}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-2 border-t border-border/60 items-end"
                >
                  <div className="sm:col-span-4 flex flex-col gap-0.5">
                    <label
                      htmlFor={`${uid}-exp-title`}
                      className="font-label-sm text-label-sm text-secondary"
                    >
                      Nama Lomba / Proyek
                    </label>
                    <input
                      id={`${uid}-exp-title`}
                      name="title"
                      type="text"
                      required
                      value={expTitle}
                      onChange={(e) => setExpTitle(e.target.value)}
                      placeholder="GEMASTIK XVIII"
                      className="px-2 py-1.5 rounded bg-background border border-border font-body-sm text-body-sm"
                    />
                  </div>
                  <div className="sm:col-span-3 flex flex-col gap-0.5">
                    <label
                      htmlFor={`${uid}-exp-org`}
                      className="font-label-sm text-label-sm text-secondary"
                    >
                      Penyelenggara
                    </label>
                    <input
                      id={`${uid}-exp-org`}
                      name="organizer"
                      type="text"
                      value={expOrganizer}
                      onChange={(e) => setExpOrganizer(e.target.value)}
                      placeholder="Kemendikbud"
                      className="px-2 py-1.5 rounded bg-background border border-border font-body-sm text-body-sm"
                    />
                  </div>
                  <div className="sm:col-span-3 flex flex-col gap-0.5">
                    <label
                      htmlFor={`${uid}-exp-ach`}
                      className="font-label-sm text-label-sm text-secondary"
                    >
                      Capaian
                    </label>
                    <input
                      id={`${uid}-exp-ach`}
                      name="achievement"
                      type="text"
                      value={expAchievement}
                      onChange={(e) => setExpAchievement(e.target.value)}
                      placeholder="Juara 1 / Finalis"
                      className="px-2 py-1.5 rounded bg-background border border-border font-body-sm text-body-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-1.5 px-2 rounded bg-primary-container text-on-primary font-label-md text-label-md hover:bg-primary cursor-pointer"
                    >
                      + Tambah
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
