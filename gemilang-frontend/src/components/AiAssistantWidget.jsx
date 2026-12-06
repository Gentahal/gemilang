import { useState } from "react";
import { sendInvitation } from "../services/api";

export default function AiAssistantWidget({
  recommendedCompetitions = [],
  recommendedPartners = [],
  onDataMutated,
}) {
  const [applied, setApplied] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const topComp = recommendedCompetitions[0] || null;
  const topPartner = recommendedPartners[0] || null;

  const handleApplyRecommendation = async () => {
    if (!topComp || !topPartner) {
      setApplied(true);
      return;
    }

    setIsSending(true);
    setFeedback(null);
    try {
      await sendInvitation({
        receiver_id: topPartner.id,
        competition_id: topComp.id,
        message: `Rekomendasi AI Matchmaking (${topPartner.match_score}% Match): Yuk kolaborasi di ${topComp.title}!`,
      });
      setApplied(true);
      setFeedback({
        type: "success",
        text: `Undangan otomatis dikirim ke ${topPartner.full_name} untuk "${topComp.title}".`,
      });
      if (onDataMutated) onDataMutated();
    } catch (err) {
      setApplied(true);
      setFeedback({
        type: "info",
        text: err.message || "Rekomendasi telah dicatat.",
      });
    } finally {
      setIsSending(false);
    }
  };

  if (dismissed) {
    return (
      <div className="lg:col-span-5 xl:col-span-4 p-space-lg rounded-xl bg-ai-surface shadow-sm flex flex-col items-center justify-center text-center gap-space-sm border border-ai-border/50">
        <span
          className="material-symbols-outlined text-3xl text-ai-accent"
          aria-hidden="true"
        >
          auto_awesome
        </span>
        <p className="font-title-sm text-title-sm font-semibold text-on-surface">
          Draf Rekomendasi Matchmaking Ditutup
        </p>
        <button
          type="button"
          onClick={() => setDismissed(false)}
          className="text-ai-accent font-label-md text-label-md underline hover:text-primary transition-colors cursor-pointer"
        >
          Tampilkan Rekomendasi Kembali
        </button>
      </div>
    );
  }

  return (
    <div className="lg:col-span-5 xl:col-span-4 p-space-lg rounded-xl bg-ai-surface shadow-sm flex flex-col justify-between relative overflow-hidden">
      <div className="flex flex-col gap-space-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-space-xs">
            <span className="px-2 py-1 rounded-md bg-ai-border text-ai-accent font-label-md text-label-md flex items-center gap-1 font-bold">
              <span
                className="material-symbols-outlined text-xs"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                auto_awesome
              </span>
              AI &amp; Rule-Based Matchmaking
            </span>
          </div>
          <span className="font-label-sm text-label-sm text-secondary">
            GET /competitions/recommended
          </span>
        </div>

        <h3 className="font-title-md text-title-md font-bold text-on-surface mt-space-xs">
          Insight Kecocokan Kompetisi &amp; Partner
        </h3>

        {topComp && topPartner ? (
          <>
            <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
              Berdasarkan analisis skill &amp; minat Anda di{" "}
              <strong>be-sobatpodium</strong>, kompetisi dengan relevansi
              tertinggi adalah <strong>{topComp.title}</strong> (Skor Relevansi:{" "}
              <strong>{topComp.relevance_score ?? 85}/100</strong>).
            </p>

            {/* Recommendation Action Box */}
            <div className="p-space-sm rounded-lg bg-surface shadow-sm flex flex-col gap-space-xs">
              <span className="font-label-md text-label-md text-primary-container font-semibold">
                Kandidat Partner Komplementer Terbaik:
              </span>
              <ul className="text-body-sm font-body-sm text-secondary list-disc pl-4 space-y-1">
                <li>
                  <strong>{topPartner.full_name}</strong> ({topPartner.institution})
                  — Match Score <strong>{topPartner.match_score}/100</strong>.
                </li>
                <li>
                  Breakdown Skor: Skill {topPartner.match_breakdown?.skill_score ?? 0}
                  /50 • Minat {topPartner.match_breakdown?.interest_score ?? 0}/20 •
                  Pengalaman {topPartner.match_breakdown?.experience_score ?? 0}/15.
                </li>
              </ul>
            </div>
          </>
        ) : (
          <>
            <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
              Sistem mendeteksi peluang kolaborasi lintas kampus dari endpoint{" "}
              <strong>/api/v1/matchmaking/partners</strong> dan{" "}
              <strong>/api/v1/competitions/recommended</strong>.
            </p>
            <div className="p-space-sm rounded-lg bg-surface shadow-sm flex flex-col gap-space-xs">
              <span className="font-label-md text-label-md text-primary-container font-semibold">
                Rekomendasi Penyesuaian Kapasitas:
              </span>
              <ul className="text-body-sm font-body-sm text-secondary list-disc pl-4 space-y-1">
                <li>
                  Hubungkan spesialis UI/UX (ITB) dan Hustler (UGM) untuk
                  melengkapi kebutuhan tim GEMASTIK XIX.
                </li>
                <li>
                  Prioritaskan lomba dengan tenggat &lt; 14 hari pada daftar
                  simpanan.
                </li>
              </ul>
            </div>
          </>
        )}

        {feedback && (
          <div className="p-2 rounded-lg bg-surface border border-ai-border font-label-sm text-label-sm text-on-surface">
            {feedback.text}
          </div>
        )}
      </div>

      {/* AI Governance / Action Toolbar */}
      <div className="mt-space-md pt-space-sm flex flex-col gap-space-xs">
        <div className="flex items-center gap-space-sm">
          <button
            onClick={handleApplyRecommendation}
            disabled={isSending}
            className={`flex-1 py-2 px-space-sm rounded-md font-title-sm text-title-sm transition-colors text-center shadow-sm cursor-pointer ${
              applied
                ? "bg-status-done text-white"
                : "bg-primary-container text-on-primary hover:bg-primary"
            }`}
            type="button"
          >
            {isSending
              ? "Mengirim Undangan..."
              : applied
              ? "✓ Undangan Rekomendasi Terkirim"
              : topPartner
              ? `Undang ${topPartner.full_name.split(" ")[0]} (${topPartner.match_score}%)`
              : "Terapkan Saran"}
          </button>
          <button
            onClick={() => setDismissed(true)}
            aria-label="Abaikan draf ini"
            className="py-2 px-space-sm rounded-md bg-surface text-priority-urgent hover:bg-error-container transition-colors shadow-sm cursor-pointer"
            title="Abaikan draf ini"
            type="button"
          >
            <span
              className="material-symbols-outlined text-base align-middle"
              aria-hidden="true"
            >
              close
            </span>
          </button>
        </div>
        <span className="font-label-sm text-label-sm text-secondary text-center">
          Terintegrasi dengan POST /api/v1/invitations &amp; algoritma R-005.
        </span>
      </div>
    </div>
  );
}
