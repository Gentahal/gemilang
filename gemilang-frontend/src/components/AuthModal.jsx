import { useState, useId } from "react";
import { Eye, EyeOff, LogOut } from "lucide-react";
import Modal from "./ui/Modal";
import {
  clearSession,
  loginAccount,
  registerAccount,
  updateMe,
} from "../services/api";
import { getInitials } from "../utils/projectUtils";

const ROLES = ["Project Manager", "Member", "Admin"];

export default function AuthModal({
  isOpen,
  currentUser,
  onClose,
  onAuthChange,
  onNotify,
}) {
  const [tab, setTab] = useState(currentUser ? "profile" : "login");
  const [showPassword, setShowPassword] = useState(false);

  // Login
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Register
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regRole, setRegRole] = useState("Project Manager");
  const [regTitle, setRegTitle] = useState("");

  // Profile
  const [editName, setEditName] = useState(currentUser?.name || "");
  const [editRole, setEditRole] = useState(
    currentUser?.role || "Project Manager"
  );
  const [editTitle, setEditTitle] = useState(currentUser?.title || "");

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const uid = useId();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      const data = await loginAccount(loginEmail.trim(), loginPassword);
      onAuthChange?.(data.user);
      onNotify?.(`Selamat datang kembali, ${data.user.name}.`, "success");
      onClose?.();
    } catch (err) {
      setError(err.message || "Gagal masuk. Periksa email dan password.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    if (regPassword.length < 6) {
      setError("Password minimal 6 karakter.");
      return;
    }
    setIsSubmitting(true);
    try {
      const data = await registerAccount({
        name: regName.trim(),
        email: regEmail.trim(),
        password: regPassword,
        role: regRole,
        title: regTitle.trim(),
      });
      onAuthChange?.(data.user);
      onNotify?.(`Akun ${data.user.name} berhasil dibuat.`, "success");
      onClose?.();
    } catch (err) {
      setError(err.message || "Pendaftaran gagal.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      const updated = await updateMe({
        name: editName.trim(),
        role: editRole,
        title: editTitle.trim(),
      });
      onAuthChange?.(updated);
      onNotify?.("Profil berhasil diperbarui.", "success");
      onClose?.();
    } catch (err) {
      setError(err.message || "Gagal memperbarui profil.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = () => {
    clearSession();
    onAuthChange?.(null);
    onNotify?.("Anda telah keluar dari sesi akun.", "info");
    onClose?.();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={currentUser ? "Profil & Akun" : "Masuk ke GEMILANG by Gentahal"}
      subtitle={
        currentUser
          ? "Kelola identitas dan peran Anda pada ruang kerja."
          : "Masuk atau buat akun baru agar aktivitas dan proyek tercatat atas nama Anda."
      }
      maxWidth="max-w-md"
    >
      {!currentUser && (
        <div className="flex p-1 rounded-xl bg-slate-100 mb-5">
          {[
            { id: "login", label: "Masuk" },
            { id: "register", label: "Daftar Akun" },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setError("");
              }}
              className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                tab === item.id
                  ? "bg-white text-slate-900 shadow-card"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-4 px-3.5 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium"
        >
          {error}
        </div>
      )}

      {currentUser ? (
        <form onSubmit={handleProfileSave} className="flex flex-col gap-4">
          <div className="flex items-center gap-3.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
            <div className="w-11 h-11 rounded-full bg-slate-900 text-white text-sm font-semibold flex items-center justify-center shrink-0">
              {getInitials(currentUser.name)}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">
                {currentUser.name}
              </p>
              <p className="text-xs text-slate-500 truncate">
                {currentUser.email}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={`${uid}-pname`}
              className="text-xs font-medium text-slate-700"
            >
              Nama Lengkap
            </label>
            <input
              id={`${uid}-pname`}
              type="text"
              required
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={`${uid}-prole`}
                className="text-xs font-medium text-slate-700"
              >
                Peran
              </label>
              <select
                id={`${uid}-prole`}
                value={editRole}
                onChange={(e) => setEditRole(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={`${uid}-ptitle`}
                className="text-xs font-medium text-slate-700"
              >
                Divisi / Jabatan
              </label>
              <input
                id={`${uid}-ptitle`}
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                placeholder="Mis. Frontend Engineer"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-3 mt-1 border-t border-slate-100 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {isSubmitting ? "Menyimpan..." : "Simpan Profil"}
            </button>
          </div>
        </form>
      ) : tab === "login" ? (
        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={`${uid}-lemail`}
              className="text-xs font-medium text-slate-700"
            >
              Email
            </label>
            <input
              id={`${uid}-lemail`}
              type="email"
              required
              autoComplete="email"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="nama@instansi.id"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={`${uid}-lpass`}
              className="text-xs font-medium text-slate-700"
            >
              Password
            </label>
            <div className="relative">
              <input
                id={`${uid}-lpass`}
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Masukkan password"
                className="w-full pl-3 pr-10 py-2 rounded-lg border border-slate-200 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={
                  showPassword ? "Sembunyikan password" : "Tampilkan password"
                }
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-1 py-2.5 rounded-lg text-sm font-medium bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-60 transition-colors cursor-pointer"
          >
            {isSubmitting ? "Memproses..." : "Masuk"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleRegister} className="flex flex-col gap-3.5">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={`${uid}-rname`}
              className="text-xs font-medium text-slate-700"
            >
              Nama Lengkap
            </label>
            <input
              id={`${uid}-rname`}
              type="text"
              required
              value={regName}
              onChange={(e) => setRegName(e.target.value)}
              placeholder="Contoh: Genta Halilintar"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={`${uid}-remail`}
              className="text-xs font-medium text-slate-700"
            >
              Email
            </label>
            <input
              id={`${uid}-remail`}
              type="email"
              required
              value={regEmail}
              onChange={(e) => setRegEmail(e.target.value)}
              placeholder="nama@instansi.id"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={`${uid}-rpass`}
              className="text-xs font-medium text-slate-700"
            >
              Password (minimal 6 karakter)
            </label>
            <input
              id={`${uid}-rpass`}
              type={showPassword ? "text" : "password"}
              required
              minLength={6}
              value={regPassword}
              onChange={(e) => setRegPassword(e.target.value)}
              placeholder="Buat password aman"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={`${uid}-rrole`}
                className="text-xs font-medium text-slate-700"
              >
                Peran
              </label>
              <select
                id={`${uid}-rrole`}
                value={regRole}
                onChange={(e) => setRegRole(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={`${uid}-rtitle`}
                className="text-xs font-medium text-slate-700"
              >
                Divisi (opsional)
              </label>
              <input
                id={`${uid}-rtitle`}
                type="text"
                value={regTitle}
                onChange={(e) => setRegTitle(e.target.value)}
                placeholder="Mis. Product"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-1 py-2.5 rounded-lg text-sm font-medium bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-60 transition-colors cursor-pointer"
          >
            {isSubmitting ? "Mendaftarkan..." : "Buat Akun"}
          </button>
        </form>
      )}
    </Modal>
  );
}
