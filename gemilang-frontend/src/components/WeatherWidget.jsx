import { API_BASE_URL, SUPABASE_CONFIG } from "../services/api";

export default function WeatherWidget({
  healthStatus = null,
  currentUser = null,
  nearestCompetition = null,
}) {
  const isHealthy = healthStatus?.status === "healthy";
  const locationLabel = currentUser?.location_name || "Depok / DKI Jakarta";
  const distanceKm =
    nearestCompetition?.distance_km !== undefined &&
    nearestCompetition?.distance_km !== null
      ? nearestCompetition.distance_km
      : 1.2;

  return (
    <div className="lg:col-span-4 p-space-lg rounded-xl bg-surface shadow-sm flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between pb-space-sm">
          <div className="flex items-center gap-space-xs">
            <span
              className="material-symbols-outlined text-secondary text-sm"
              aria-hidden="true"
            >
              hub
            </span>
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
              Geo &amp; Cloud API Node
            </span>
          </div>
          <span
            className={`px-2 py-0.5 rounded-full font-label-sm text-label-sm font-semibold flex items-center gap-1 ${
              isHealthy
                ? "bg-surface-container-low text-status-done"
                : "bg-error-container text-on-error-container"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isHealthy ? "bg-status-done" : "bg-priority-urgent"
              }`}
            ></span>
            {isHealthy ? "PostgreSQL Healthy" : "Offline Fallback"}
          </span>
        </div>

        <div className="flex items-center justify-between mt-space-sm">
          <div className="min-w-0 pr-2">
            <span className="font-label-sm text-label-sm text-secondary block">
              Titik Koordinat Pengguna
            </span>
            <h3 className="font-headline-md text-headline-md font-bold text-on-surface truncate">
              {locationLabel}
            </h3>
            <p className="font-body-sm text-body-sm text-secondary mt-0.5 truncate">
              {nearestCompetition
                ? `Terdekat: ${nearestCompetition.name}`
                : "Haversine Geo-Distance Active"}
            </p>
          </div>
          <div className="text-right shrink-0">
            <div className="flex items-start justify-end">
              <span className="font-display-lg text-display-lg font-bold text-on-surface">
                {distanceKm}
              </span>
              <span className="font-headline-md text-headline-md text-secondary mt-1 ml-0.5">
                km
              </span>
            </div>
            <span className="font-label-sm text-label-sm text-secondary">
              Jarak ke Venue
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-space-sm mt-space-md pt-space-sm">
          <div className="p-space-sm rounded-lg bg-surface-container-low flex flex-col">
            <span className="font-label-sm text-label-sm text-secondary flex items-center gap-1">
              <span className="material-symbols-outlined text-xs" aria-hidden="true">
                database
              </span>{" "}
              Primary DB
            </span>
            <span className="font-title-sm text-title-sm text-on-surface font-semibold mt-1 truncate">
              Neon PostgreSQL
            </span>
          </div>
          <div className="p-space-sm rounded-lg bg-surface-container-low flex flex-col">
            <span className="font-label-sm text-label-sm text-secondary flex items-center gap-1">
              <span className="material-symbols-outlined text-xs" aria-hidden="true">
                cloud_done
              </span>{" "}
              Storage Bucket
            </span>
            <span className="font-title-sm text-title-sm text-on-surface font-semibold mt-1 truncate">
              Supabase ({SUPABASE_CONFIG.avatarBucket})
            </span>
          </div>
        </div>
      </div>

      <div className="mt-space-md pt-space-sm flex items-center justify-between font-label-sm text-label-sm text-secondary">
        <span className="flex items-center gap-1 truncate">
          <span className="material-symbols-outlined text-xs" aria-hidden="true">
            dns
          </span>
          {API_BASE_URL}/health
        </span>
        <span className="font-medium text-on-surface shrink-0">be-sobatpodium</span>
      </div>
    </div>
  );
}
