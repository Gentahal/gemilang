import { useState, useEffect, useId } from "react";
import {
  API_BASE_URL,
  apiRequest,
  ensureAuthenticated,
  fetchCompetitions,
  fetchMatchmakingPartners,
  fetchInvitations,
  fetchMyTeams,
  sendInvitation,
  respondToInvitation,
  createTeam,
  formatIndonesianDate,
} from "../services/api";

async function requestSobatPodiumData(simulateFailure = false, signal) {
  if (simulateFailure) {
    await apiRequest("/invalid-endpoint-404", { signal, retryAuth: false });
    return null;
  }

  await ensureAuthenticated();

  const [compRes, matchRes, invRes, teamRes] = await Promise.all([
    fetchCompetitions({ page: 1, limit: 10 }, signal),
    fetchMatchmakingPartners({}, signal),
    fetchInvitations("all", signal),
    fetchMyTeams(signal),
  ]);

  return {
    compList: compRes.items || [],
    partnerList: matchRes.partners || [],
    invList: invRes || [],
    teamList: teamRes || [],
  };
}

export default function ExternalTaskSync({ onDataMutated }) {
  // State utama untuk konsumsi API be-sobatpodium (Data, Loading, Error)
  const [invitations, setInvitations] = useState([]);
  const [partners, setPartners] = useState([]);
  const [competitions, setCompetitions] = useState([]);
  const [teams, setTeams] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // State untuk form pengiriman Undangan / Tim Kolaborasi baru (HTTP POST ke be-sobatpodium)
  const [postMode, setPostMode] = useState("invitation"); // "invitation" | "team"
  const [messageOrTeamName, setMessageOrTeamName] = useState("");
  const [selectedPartnerId, setSelectedPartnerId] = useState("");
  const [selectedCompetitionId, setSelectedCompetitionId] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [postFeedback, setPostFeedback] = useState(null);

  // ID unik untuk aksesibilitas relasi <label> dan <input>
  const baseId = useId();
  const titleInputId = `${baseId}-collab-message`;
  const titleErrorId = `${baseId}-collab-message-error`;
  const partnerSelectId = `${baseId}-partner-select`;
  const compSelectId = `${baseId}-competition-select`;

  const applyFetchedData = (bundle) => {
    if (!bundle) return;
    setCompetitions(bundle.compList);
    setPartners(bundle.partnerList);
    setInvitations(bundle.invList);
    setTeams(bundle.teamList);

    if (bundle.partnerList.length > 0) {
      setSelectedPartnerId((prev) => prev || String(bundle.partnerList[0].id));
    }
    if (bundle.compList.length > 0) {
      setSelectedCompetitionId((prev) => prev || String(bundle.compList[0].id));
    }
  };

  // Fungsi pemuatan ulang data (dipanggil pada tombol "Coba Lagi", "Muat Ulang", atau "Uji Error")
  const fetchExternalTasks = async (simulateFailure = false) => {
    setIsLoading(true);
    setError(null);

    try {
      const bundle = await requestSobatPodiumData(simulateFailure);
      applyFetchedData(bundle);
    } catch (err) {
      setError(
        err.message ||
          `Tidak dapat terhubung ke server be-sobatpodium (${API_BASE_URL}). Pastikan backend berjalan di port 3000.`
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Pengambilan data awal otomatis saat komponen pertama kali dipasang (mount)
  useEffect(() => {
    const controller = new AbortController();

    requestSobatPodiumData(false, controller.signal)
      .then((bundle) => {
        applyFetchedData(bundle);
        setError(null);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setError(
          err.message ||
            `Tidak dapat terhubung ke server be-sobatpodium (${API_BASE_URL}).`
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  // Validasi input pada event blur (menghindari pesan error prematur saat masih mengetik)
  const handleTitleBlur = () => {
    if (messageOrTeamName.length > 0 && messageOrTeamName.trim().length < 4) {
      setFieldError(
        postMode === "invitation"
          ? "Pesan ajakan kolaborasi minimal terdiri dari 4 karakter."
          : "Nama tim minimal terdiri dari 4 karakter."
      );
    }
  };

  // Fungsi pengiriman data baru ke API be-sobatpodium menggunakan metode POST
  const handleCreateCollaboration = async (e) => {
    e.preventDefault();
    setPostFeedback(null);

    const trimmedText = messageOrTeamName.trim();
    if (!trimmedText) {
      setFieldError(
        postMode === "invitation"
          ? "Pesan ajakan kolaborasi wajib diisi sebelum dikirim ke API."
          : "Nama tim baru wajib diisi sebelum dikirim ke API."
      );
      return;
    }
    if (trimmedText.length < 4) {
      setFieldError("Input minimal terdiri dari 4 karakter.");
      return;
    }

    setIsSubmitting(true);

    try {
      if (postMode === "invitation") {
        const createdInv = await sendInvitation({
          receiver_id: Number(selectedPartnerId),
          competition_id: Number(selectedCompetitionId),
          message: trimmedText,
        });

        const bundle = await requestSobatPodiumData(false);
        applyFetchedData(bundle);
        setMessageOrTeamName("");
        setFieldError("");
        setPostFeedback({
          type: "success",
          message: `Undangan kolaborasi ke ${
            createdInv?.receiver_name || "Partner"
          } untuk "${
            createdInv?.competition_title || "Kompetisi"
          }" berhasil dikirim via POST /api/v1/invitations (ID #${createdInv?.id}).`,
        });
      } else {
        const createdTeam = await createTeam({
          name: trimmedText,
          competition_id: Number(selectedCompetitionId),
          description: `Tim kolaborasi GEMILANG x Sobat Podium`,
        });

        const bundle = await requestSobatPodiumData(false);
        applyFetchedData(bundle);
        setMessageOrTeamName("");
        setFieldError("");
        setPostFeedback({
          type: "success",
          message: `Tim "${createdTeam?.name}" berhasil dibuat via POST /api/v1/teams (ID #${createdTeam?.id}).`,
        });
      }

      if (onDataMutated) onDataMutated();
    } catch (err) {
      setPostFeedback({
        type: "error",
        message:
          err.message || "Terjadi kendala saat mengirim data ke API be-sobatpodium.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Respon undangan kolaborasi (PATCH /api/v1/invitations/:id/respond)
  const handleRespondInvitation = async (invitationId, status) => {
    try {
      const res = await respondToInvitation(invitationId, status);
      const bundle = await requestSobatPodiumData(false);
      applyFetchedData(bundle);
      setPostFeedback({
        type: "success",
        message:
          status === "accepted"
            ? `Undangan #${invitationId} diterima! Tim #${res?.team_id} otomatis dibentuk/diperbarui.`
            : `Undangan #${invitationId} telah ditolak.`,
      });
      if (onDataMutated) onDataMutated();
    } catch (err) {
      setPostFeedback({
        type: "error",
        message: err.message || "Gagal merespon undangan.",
      });
    }
  };

  return (
    <section className="p-space-lg rounded-xl bg-surface shadow-sm flex flex-col gap-space-lg">
      {/* Header Panel Sinkronisasi API be-sobatpodium */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md pb-space-md border-b border-border/60">
        <div className="flex items-start sm:items-center gap-space-sm">
          <div className="p-2 rounded-lg bg-surface-container-low text-primary-container shrink-0">
            <span
              className="material-symbols-outlined text-lg"
              aria-hidden="true"
            >
              cloud_sync
            </span>
          </div>
          <div>
            <div className="flex items-center gap-space-xs flex-wrap">
              <h2 className="font-title-md text-title-md font-bold text-on-surface">
                Sinkronisasi Matchmaking, Tim &amp; Undangan (API be-sobatpodium)
              </h2>
              {!isLoading && !error && (
                <span className="px-2 py-0.5 rounded-full bg-surface-container-low text-status-done font-label-sm text-label-sm font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-status-done"></span>
                  GET /api/v1 • {partners.length} Partner • {teams.length} Tim •{" "}
                  {invitations.length} Undangan
                </span>
              )}
            </div>
            <p className="font-label-sm text-label-sm text-secondary mt-0.5">
              Terhubung langsung ke REST API{" "}
              <code className="px-1 py-0.5 rounded bg-surface-container-low text-on-surface">
                {API_BASE_URL}
              </code>{" "}
              (PostgreSQL Neon &amp; Rule-Based Matchmaking)
            </p>
          </div>
        </div>

        {/* Tombol Utilitas Refresh & Uji Kondisi Error */}
        <div className="flex items-center gap-space-xs shrink-0">
          <button
            type="button"
            onClick={() => fetchExternalTasks(false)}
            disabled={isLoading}
            className="flex items-center gap-1 px-space-sm py-1.5 rounded-lg bg-surface-container-low text-on-surface hover:bg-surface-container font-label-md text-label-md transition-colors disabled:opacity-50 cursor-pointer"
          >
            <span
              className={`material-symbols-outlined text-sm ${
                isLoading ? "animate-spin" : ""
              }`}
              aria-hidden="true"
            >
              refresh
            </span>
            <span>Muat Ulang</span>
          </button>

          <button
            type="button"
            onClick={() => fetchExternalTasks(true)}
            disabled={isLoading}
            className="flex items-center gap-1 px-space-sm py-1.5 rounded-lg border border-border text-secondary hover:text-priority-urgent hover:border-priority-urgent/40 font-label-md text-label-md transition-colors disabled:opacity-50 cursor-pointer"
          >
            <span
              className="material-symbols-outlined text-sm"
              aria-hidden="true"
            >
              bug_report
            </span>
            <span>Uji Error</span>
          </button>
        </div>
      </div>

      {/* Interaksi Form POST: Kirim Undangan Kolaborasi atau Buat Tim Baru ke API be-sobatpodium */}
      <form
        method="POST"
        action={`${API_BASE_URL}/${postMode === "invitation" ? "invitations" : "teams"}`}
        onSubmit={handleCreateCollaboration}
        noValidate
        className="p-space-md rounded-xl bg-surface-container-low/60 border border-border/70 flex flex-col gap-space-sm"
      >
        <div className="flex items-center justify-between flex-wrap gap-space-xs">
          <div className="flex items-center gap-space-sm flex-wrap">
            <span className="font-title-sm text-title-sm font-semibold text-on-surface flex items-center gap-1.5">
              <span
                className="material-symbols-outlined text-base text-primary-container"
                aria-hidden="true"
              >
                send
              </span>
              Kirim Data Kolaborasi ke Server API (HTTP POST)
            </span>

            {/* Pilihan Mode Aksi POST (2 opsi -> Radio buttons sesuai panduan Forms < 6 opsi) */}
            <fieldset className="flex items-center gap-2 bg-surface px-2.5 py-1 rounded-lg border border-border">
              <legend className="sr-only">Pilih jenis aksi HTTP POST</legend>
              <label className="flex items-center gap-1 font-label-sm text-label-sm text-on-surface cursor-pointer">
                <input
                  type="radio"
                  name="postMode"
                  value="invitation"
                  checked={postMode === "invitation"}
                  onChange={() => {
                    setPostMode("invitation");
                    setFieldError("");
                  }}
                  className="accent-primary-container"
                />
                <span>Undang Partner (/invitations)</span>
              </label>
              <label className="flex items-center gap-1 font-label-sm text-label-sm text-on-surface cursor-pointer">
                <input
                  type="radio"
                  name="postMode"
                  value="team"
                  checked={postMode === "team"}
                  onChange={() => {
                    setPostMode("team");
                    setFieldError("");
                  }}
                  className="accent-primary-container"
                />
                <span>Buat Tim Baru (/teams)</span>
              </label>
            </fieldset>
          </div>

          <span className="font-label-sm text-label-sm text-secondary">
            POST {API_BASE_URL}/{postMode === "invitation" ? "invitations" : "teams"}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-space-sm items-start">
          {/* Input Pesan Undangan / Nama Tim */}
          <div
            className={`${
              postMode === "invitation" ? "md:col-span-5" : "md:col-span-6"
            } flex flex-col gap-1`}
          >
            <label
              htmlFor={titleInputId}
              className="font-label-md text-label-md text-on-surface"
            >
              {postMode === "invitation"
                ? "Pesan Undangan Kolaborasi"
                : "Nama Tim Kompetisi Baru"}{" "}
              <span className="text-priority-urgent">*</span>
            </label>
            <input
              id={titleInputId}
              name={postMode === "invitation" ? "message" : "name"}
              type="text"
              required
              minLength={4}
              value={messageOrTeamName}
              onChange={(e) => {
                setMessageOrTeamName(e.target.value);
                if (fieldError) setFieldError("");
              }}
              onBlur={handleTitleBlur}
              aria-invalid={fieldError ? "true" : "false"}
              aria-describedby={fieldError ? titleErrorId : undefined}
              placeholder={
                postMode === "invitation"
                  ? "Contoh: Yuk kolaborasi satu tim di GEMASTIK XIX!"
                  : "Contoh: Tim Garuda Nusantara UI-ITB"
              }
              className={`w-full px-space-sm py-2 rounded-lg bg-surface border font-body-md text-body-md text-on-surface placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary-container transition-all ${
                fieldError ? "border-priority-urgent" : "border-border"
              }`}
            />
            {fieldError && (
              <span
                id={titleErrorId}
                role="alert"
                className="font-label-sm text-label-sm text-priority-urgent flex items-center gap-1 mt-0.5"
              >
                <span
                  className="material-symbols-outlined text-xs"
                  aria-hidden="true"
                >
                  error
                </span>
                {fieldError}
              </span>
            )}
          </div>

          {/* Pilihan Calon Partner (hanya tampil saat mode invitation) */}
          {postMode === "invitation" && (
            <div className="md:col-span-3 flex flex-col gap-1">
              <label
                htmlFor={partnerSelectId}
                className="font-label-md text-label-md text-on-surface"
              >
                Calon Partner (Matchmaking)
              </label>
              <select
                id={partnerSelectId}
                name="receiver_id"
                value={selectedPartnerId}
                onChange={(e) => setSelectedPartnerId(e.target.value)}
                className="w-full px-space-sm py-2 rounded-lg bg-surface border border-border font-body-md text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container transition-all"
              >
                {partners.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.full_name} ({p.match_score}% Match • {p.institution})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Pilihan Kompetisi Tujuan */}
          <div
            className={`${
              postMode === "invitation" ? "md:col-span-2" : "md:col-span-4"
            } flex flex-col gap-1`}
          >
            <label
              htmlFor={compSelectId}
              className="font-label-md text-label-md text-on-surface"
            >
              Target Kompetisi
            </label>
            <select
              id={compSelectId}
              name="competition_id"
              value={selectedCompetitionId}
              onChange={(e) => setSelectedCompetitionId(e.target.value)}
              className="w-full px-space-sm py-2 rounded-lg bg-surface border border-border font-body-md text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container transition-all"
            >
              {competitions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          {/* Tombol Submit POST */}
          <div className="md:col-span-2 flex flex-col justify-end md:pt-5">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2 px-space-md rounded-lg bg-primary-container text-on-primary font-title-sm text-title-sm shadow-sm hover:bg-primary transition-colors flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer"
            >
              <span
                className={`material-symbols-outlined text-base ${
                  isSubmitting ? "animate-spin" : ""
                }`}
                aria-hidden="true"
              >
                {isSubmitting ? "progress_activity" : "add_task"}
              </span>
              <span>{isSubmitting ? "Mengirim..." : "Kirim POST"}</span>
            </button>
          </div>
        </div>

        {/* Feedback Pengiriman POST */}
        {postFeedback && (
          <div
            role={postFeedback.type === "error" ? "alert" : "status"}
            aria-live="polite"
            className={`mt-1 px-space-sm py-2 rounded-lg font-body-sm text-body-sm flex items-center justify-between gap-space-sm ${
              postFeedback.type === "error"
                ? "bg-error-container text-on-error-container"
                : "bg-status-done/15 text-on-surface border border-status-done/30"
            }`}
          >
            <div className="flex items-center gap-1.5">
              <span
                className={`material-symbols-outlined text-base ${
                  postFeedback.type === "error"
                    ? "text-on-error-container"
                    : "text-status-done"
                }`}
                aria-hidden="true"
              >
                {postFeedback.type === "error" ? "error" : "check_circle"}
              </span>
              <span>{postFeedback.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setPostFeedback(null)}
              className="text-secondary hover:text-on-surface p-0.5"
              aria-label="Tutup pesan status"
            >
              <span
                className="material-symbols-outlined text-sm"
                aria-hidden="true"
              >
                close
              </span>
            </button>
          </div>
        )}
      </form>

      {/* Area Render State: 1. LOADING, 2. ERROR (+ Tombol Coba Lagi), 3. SUCCESS (Render List .map()) */}
      {isLoading ? (
        <div className="flex flex-col gap-space-sm">
          <div className="flex items-center gap-space-xs text-secondary font-body-sm text-body-sm">
            <span
              className="material-symbols-outlined text-base animate-spin text-primary-container"
              aria-hidden="true"
            >
              sync
            </span>
            <span>
              Sedang memuat data matchmaking, tim, dan undangan dari be-sobatpodium...
            </span>
          </div>

          {/* Skeleton Cards sesuai bentuk konten */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-space-sm">
            {[1, 2, 3, 4].map((placeholderId) => (
              <div
                key={placeholderId}
                className="p-space-md rounded-xl border border-border bg-surface-container-low/40 animate-pulse flex flex-col gap-space-xs"
              >
                <div className="flex items-center justify-between">
                  <div className="h-4 w-24 bg-surface-container-high rounded"></div>
                  <div className="h-5 w-28 bg-surface-container-high rounded-full"></div>
                </div>
                <div className="h-4 w-4/5 bg-surface-container-high rounded mt-1"></div>
                <div className="h-3 w-1/2 bg-surface-container rounded mt-1"></div>
              </div>
            ))}
          </div>
        </div>
      ) : error ? (
        <div
          role="alert"
          className="p-space-lg rounded-xl bg-error-container/50 border border-priority-urgent/30 flex flex-col items-center justify-center text-center gap-space-sm"
        >
          <div className="w-12 h-12 rounded-full bg-error-container text-on-error-container flex items-center justify-center">
            <span
              className="material-symbols-outlined text-2xl"
              aria-hidden="true"
            >
              cloud_off
            </span>
          </div>
          <div className="flex flex-col gap-1 max-w-md">
            <h3 className="font-title-md text-title-md font-bold text-on-surface">
              Gagal Memuat Data API be-sobatpodium
            </h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              {error}
            </p>
          </div>
          {/* Interaksi Khusus Kondisi Error: Tombol "Coba Lagi" */}
          <button
            type="button"
            onClick={() => fetchExternalTasks(false)}
            className="mt-1 flex items-center gap-1.5 px-space-md py-2 rounded-lg bg-primary-container text-on-primary font-title-sm text-title-sm shadow-sm hover:bg-primary transition-colors cursor-pointer"
          >
            <span
              className="material-symbols-outlined text-base"
              aria-hidden="true"
            >
              replay
            </span>
            <span>Coba Lagi</span>
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-space-md">
          {/* Sub-section 1: Rekomendasi Partner Matchmaking (GET /api/v1/matchmaking/partners) */}
          <div className="flex flex-col gap-space-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-title-sm text-title-sm font-bold text-on-surface flex items-center gap-1.5">
                <span
                  className="material-symbols-outlined text-base text-primary-container"
                  aria-hidden="true"
                >
                  group_add
                </span>
                Rekomendasi Partner Kolaborasi (GET /api/v1/matchmaking/partners)
              </h3>
              <span className="font-label-sm text-label-sm text-secondary">
                Diurutkan berdasarkan Match Score tertinggi (0–100)
              </span>
            </div>

            <ul
              role="list"
              className="grid grid-cols-1 md:grid-cols-3 gap-space-sm list-none p-0 m-0"
            >
              {partners.map((partner) => (
                <li
                  key={partner.id}
                  className="p-space-md rounded-xl border border-border bg-background/60 hover:bg-surface-container-low/50 transition-colors flex flex-col justify-between gap-space-sm"
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <img
                          loading="lazy"
                          decoding="async"
                          src={
                            partner.avatar_url ||
                            `https://ui-avatars.com/api/?name=${encodeURIComponent(
                              partner.full_name
                            )}&background=2563EB&color=fff`
                          }
                          alt={partner.full_name}
                          className="w-9 h-9 rounded-full object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-title-sm text-title-sm font-bold text-on-surface truncate">
                            {partner.full_name}
                          </p>
                          <p className="font-label-sm text-label-sm text-secondary truncate">
                            {partner.institution} • {partner.major}
                          </p>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-status-done/15 text-status-done font-label-sm text-label-sm font-bold shrink-0">
                        {partner.match_score}% Match
                      </span>
                    </div>

                    <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2">
                      {partner.bio}
                    </p>

                    <div className="flex flex-wrap gap-1">
                      {(partner.skills || []).map((skill) => (
                        <span
                          key={skill.id}
                          className="px-2 py-0.5 rounded bg-primary-container/10 text-primary-container font-label-sm text-[11px] font-medium"
                        >
                          {skill.name}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-space-xs border-t border-border/60 flex items-center justify-between font-label-sm text-label-sm text-secondary">
                    <span className="flex items-center gap-1">
                      <span
                        className="material-symbols-outlined text-xs"
                        aria-hidden="true"
                      >
                        location_on
                      </span>
                      {partner.location_name || "Indonesia"}
                      {partner.distance_km !== null &&
                      partner.distance_km !== undefined
                        ? ` (${partner.distance_km} km)`
                        : ""}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setPostMode("invitation");
                        setSelectedPartnerId(String(partner.id));
                        setMessageOrTeamName(
                          `Halo ${partner.full_name.split(" ")[0]}, yuk kolaborasi satu tim!`
                        );
                      }}
                      className="text-primary-container hover:underline font-semibold cursor-pointer"
                    >
                      Pilih Partner →
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Sub-section 2: Daftar Tim & Undangan Kolaborasi Aktif */}
          <div className="flex flex-col gap-space-xs pt-space-sm border-t border-border/50">
            <h3 className="font-title-sm text-title-sm font-bold text-on-surface flex items-center gap-1.5">
              <span
                className="material-symbols-outlined text-base text-primary-container"
                aria-hidden="true"
              >
                diversity_3
              </span>
              Daftar Tim &amp; Riwayat Undangan Kolaborasi (/api/v1/teams &amp; /api/v1/invitations)
            </h3>

            {invitations.length === 0 && teams.length === 0 ? (
              <div className="p-space-md rounded-xl border border-dashed border-border text-center text-secondary font-body-sm text-body-sm">
                Belum ada undangan atau tim kolaborasi aktif. Gunakan form HTTP POST di atas untuk mengirim ajakan partner atau membuat tim baru!
              </div>
            ) : (
              <ul
                role="list"
                className="grid grid-cols-1 md:grid-cols-2 gap-space-sm list-none p-0 m-0"
              >
                {teams.map((team) => (
                  <li
                    key={`team-${team.id}`}
                    className="p-space-md rounded-xl border border-border bg-background/60 flex flex-col justify-between gap-space-sm"
                  >
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label-sm text-label-sm font-semibold text-primary-container bg-primary-container/10 px-2 py-0.5 rounded">
                          TIM #{team.id} • {team.competition_category}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-status-done/15 text-status-done font-label-sm text-label-sm font-semibold">
                          Status: {team.status.toUpperCase()} ({team.member_count}/
                          {team.max_team_members} Anggota)
                        </span>
                      </div>
                      <p className="font-title-sm text-title-sm font-bold text-on-surface mt-1">
                        {team.name}
                      </p>
                      <p className="font-body-sm text-body-sm text-secondary">
                        Kompetisi: {team.competition_title} • Tenggat:{" "}
                        {formatIndonesianDate(team.competition_deadline)}
                      </p>
                    </div>
                    <div className="pt-space-xs border-t border-border/60 flex items-center justify-between font-label-sm text-label-sm text-secondary">
                      <span>
                        Anggota:{" "}
                        {(team.members || []).map((m) => m.full_name).join(", ")}
                      </span>
                      <span>GET /teams/my</span>
                    </div>
                  </li>
                ))}

                {invitations.map((inv) => {
                  const isAccepted = inv.status === "accepted";
                  const isPending = inv.status === "pending";
                  return (
                    <li
                      key={`inv-${inv.id}`}
                      className="p-space-md rounded-xl border border-border bg-background/60 flex flex-col justify-between gap-space-sm"
                    >
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between gap-space-xs">
                          <span className="font-label-sm text-label-sm font-semibold text-primary-container bg-primary-container/10 px-2 py-0.5 rounded">
                            #INV-{inv.id} • {inv.competition?.category || "Lomba"}
                          </span>

                          <span
                            className={`px-2.5 py-0.5 rounded-full font-label-sm text-label-sm font-semibold flex items-center gap-1 ${
                              isAccepted
                                ? "bg-status-done/15 text-status-done"
                                : isPending
                                ? "bg-surface-container-high text-status-in-progress"
                                : "bg-error-container text-on-error-container"
                            }`}
                          >
                            <span
                              className="material-symbols-outlined text-xs"
                              aria-hidden="true"
                            >
                              {isAccepted
                                ? "check_circle"
                                : isPending
                                ? "schedule"
                                : "cancel"}
                            </span>
                            <span>{inv.status.toUpperCase()}</span>
                          </span>
                        </div>

                        <p className="font-title-sm text-title-sm font-semibold text-on-surface">
                          {inv.competition?.title}
                        </p>
                        <p className="font-body-sm text-body-sm text-secondary italic">
                          &ldquo;{inv.message || "Ajakan kolaborasi tim"}&rdquo;
                        </p>
                      </div>

                      <div className="pt-space-xs border-t border-border/60 flex items-center justify-between font-label-sm text-label-sm text-secondary flex-wrap gap-2">
                        <span>
                          {inv.sender?.full_name} → {inv.receiver?.full_name}
                        </span>
                        {isPending && (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                handleRespondInvitation(inv.id, "accepted")
                              }
                              className="px-2 py-0.5 rounded bg-status-done text-white font-semibold hover:opacity-90 cursor-pointer"
                            >
                              Terima
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleRespondInvitation(inv.id, "rejected")
                              }
                              className="px-2 py-0.5 rounded bg-error-container text-on-error-container font-semibold hover:opacity-90 cursor-pointer"
                            >
                              Tolak
                            </button>
                          </div>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
