import { useState, useId } from "react";
import { ArrowLeft, Eye, EyeOff, Loader2 } from "lucide-react";
import { loginAccount, registerAccount } from "../services/api";

const ROLES = ["Project Manager", "Member", "Admin"];

export default function AuthPage({ mode = "login", onNavigate, onAuthSuccess }) {
  const isRegister = mode === "register";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Project Manager");
  const [title, setTitle] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const uid = useId();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setError("Masukkan alamat email yang valid.");
      return;
    }

    if (isRegister) {
      if (name.trim().length < 2) {
        setError("Nama lengkap minimal 2 karakter.");
        return;
      }
      if (password.length < 6) {
        setError("Password minimal 6 karakter.");
        return;
      }
    } else if (!password) {
      setError("Password wajib diisi.");
      return;
    }

    setIsSubmitting(true);
    try {
      const data = isRegister
        ? await registerAccount({
            name: name.trim(),
            email: cleanEmail,
            password,
            role,
            title: title.trim(),
          })
        : await loginAccount(cleanEmail, password);

      onAuthSuccess?.(data.user);
    } catch (err) {
      setError(
        err.message ||
          (isRegister
            ? "Pendaftaran gagal. Periksa kembali data Anda."
            : "Email atau password tidak sesuai.")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FB] text-slate-900 flex flex-col">
      {/* Minimal Header */}
      <header className="px-5 sm:px-8 h-16 flex items-center justify-between max-w-5xl w-full mx-auto">
        <button
          type="button"
          onClick={() => onNavigate("/")}
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Beranda</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("/")}
          className="flex items-center gap-2 cursor-pointer"
        >
          <img
            src="/images/logo/logo-96.jpeg"
            alt="GEMILANG"
            width={26}
            height={26}
            className="w-6 h-6 rounded-md object-cover ring-1 ring-slate-200"
          />
          <span className="text-sm font-semibold tracking-[-0.02em] text-slate-900">
            GEMILANG
          </span>
        </button>
      </header>

      {/* Centered Auth Card */}
      <main className="flex-1 flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-[420px] bg-white rounded-2xl border border-slate-200/90 shadow-popover p-7 sm:p-8">
          <div className="mb-6">
            <h1 className="text-xl font-semibold tracking-[-0.02em] text-slate-900">
              {isRegister ? "Buat akun GEMILANG" : "Masuk ke ruang kerja"}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {isRegister
                ? "Lengkapi detail di bawah untuk mulai mengelola proyek Anda."
                : "Masukkan email dan password akun Anda untuk melanjutkan."}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium leading-relaxed"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            {isRegister && (
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor={`${uid}-name`}
                  className="text-xs font-medium text-slate-700"
                >
                  Nama Lengkap
                </label>
                <input
                  id={`${uid}-name`}
                  type="text"
                  required
                  autoComplete="name"
                  autoFocus
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder="Contoh: Genta Halilintar"
                  className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none transition-colors"
                />
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={`${uid}-email`}
                className="text-xs font-medium text-slate-700"
              >
                Alamat Email
              </label>
              <input
                id={`${uid}-email`}
                type="email"
                required
                autoComplete="email"
                autoFocus={!isRegister}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError("");
                }}
                placeholder="nama@instansi.id"
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={`${uid}-password`}
                className="text-xs font-medium text-slate-700"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id={`${uid}-password`}
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={isRegister ? 6 : undefined}
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder={
                    isRegister ? "Minimal 6 karakter" : "Masukkan password Anda"
                  }
                  className="w-full h-10 pl-3.5 pr-10 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={
                    showPassword ? "Sembunyikan password" : "Tampilkan password"
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {isRegister && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor={`${uid}-role`}
                    className="text-xs font-medium text-slate-700"
                  >
                    Peran
                  </label>
                  <select
                    id={`${uid}-role`}
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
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
                    htmlFor={`${uid}-title`}
                    className="text-xs font-medium text-slate-700"
                  >
                    Divisi (opsional)
                  </label>
                  <input
                    id={`${uid}-title`}
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Mis. Engineering"
                    className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 h-10 w-full rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {isSubmitting
                  ? isRegister
                    ? "Mendaftarkan..."
                    : "Memproses..."
                  : isRegister
                    ? "Buat Akun"
                    : "Masuk"}
              </span>
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 text-center text-xs text-slate-500">
            {isRegister ? (
              <>
                Sudah punya akun?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    onNavigate("/login");
                  }}
                  className="font-semibold text-slate-900 hover:text-indigo-600 transition-colors cursor-pointer"
                >
                  Masuk di sini
                </button>
              </>
            ) : (
              <>
                Belum punya akun?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    onNavigate("/register");
                  }}
                  className="font-semibold text-slate-900 hover:text-indigo-600 transition-colors cursor-pointer"
                >
                  Daftar gratis
                </button>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
