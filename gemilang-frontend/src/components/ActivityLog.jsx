import { formatIndonesianDate } from "../services/api";

export default function ActivityLog({
  notifications = [],
  upcomingDeadlines = [],
  unreadCount = 0,
  onMarkOneRead,
  onMarkAllRead,
}) {
  const defaultActivities = [
    {
      id: "fallback-1",
      title: "Sistem Notifikasi & Audit Terhubung",
      body: "Siap menerima notifikasi undangan kolaborasi, pembentukan tim, dan pengingat H-7 deadline dari GET /api/v1/notifications.",
      type: "system",
      is_read: true,
      created_at: new Date().toISOString(),
    },
  ];

  const itemsToRender =
    notifications && notifications.length > 0 ? notifications : defaultActivities;

  const getIconConfig = (type) => {
    switch (type) {
      case "invitation_received":
        return {
          icon: "mail",
          iconBg: "bg-surface-container-high text-primary-container",
        };
      case "invitation_accepted":
        return {
          icon: "check_circle",
          iconBg: "bg-surface-container-high text-status-done",
        };
      case "invitation_rejected":
        return {
          icon: "cancel",
          iconBg: "bg-surface-container-high text-priority-urgent",
        };
      default:
        return {
          icon: "notifications_active",
          iconBg: "bg-ai-surface text-ai-accent",
        };
    }
  };

  return (
    <div className="lg:col-span-8 p-space-lg rounded-xl bg-surface shadow-sm flex flex-col justify-between gap-space-md">
      <div>
        <div className="flex items-center justify-between pb-space-md border-b border-border/50 flex-wrap gap-2">
          <div className="flex items-center gap-space-sm">
            <div className="p-2 rounded-lg bg-surface-container-low text-secondary">
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                history
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-title-md text-title-md font-bold text-on-surface">
                  Notifikasi &amp; Aktivitas Terbaru
                </h2>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-priority-urgent/15 text-priority-urgent font-label-sm text-label-sm font-bold">
                    {unreadCount} Belum Dibaca
                  </span>
                )}
              </div>
              <p className="font-label-sm text-label-sm text-secondary">
                Sinkronisasi realtime dari GET /api/v1/notifications &amp; pengingat H-7
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {unreadCount > 0 && onMarkAllRead && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="px-2.5 py-1 rounded-lg bg-surface-container-low hover:bg-surface-container text-primary-container font-label-sm text-label-sm font-semibold transition-colors cursor-pointer"
              >
                Tandai Semua Dibaca
              </button>
            )}
            <span className="font-label-sm text-label-sm text-status-done font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-status-done"></span>
              Live Synchronized
            </span>
          </div>
        </div>

        {/* Upcoming H-7 Deadlines Banner (from /api/v1/notifications) */}
        {upcomingDeadlines && upcomingDeadlines.length > 0 && (
          <div className="mt-space-sm p-space-sm rounded-lg bg-error-container/40 border border-priority-urgent/30 flex flex-col gap-1">
            <span className="font-label-sm text-label-sm font-bold text-priority-urgent flex items-center gap-1">
              <span className="material-symbols-outlined text-sm" aria-hidden="true">
                alarm
              </span>
              Pengingat Deadline Terdekat (H-7):
            </span>
            <div className="flex flex-wrap gap-2">
              {upcomingDeadlines.map((dl) => (
                <span
                  key={dl.id}
                  className="px-2 py-0.5 rounded bg-surface text-on-surface font-label-sm text-label-sm border border-border"
                >
                  <strong>{dl.title}</strong> • {dl.days_remaining} hari lagi (
                  {formatIndonesianDate(dl.deadline)})
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Activity Timeline List */}
        <div className="flex flex-col gap-space-md mt-space-md">
          {itemsToRender.slice(0, 6).map((item) => {
            const cfg = getIconConfig(item.type);
            return (
              <div
                key={item.id}
                className={`flex items-start justify-between gap-space-md p-2 rounded-lg transition-colors ${
                  !item.is_read ? "bg-primary-container/5 border border-primary-container/20" : ""
                }`}
              >
                <div className="flex items-start gap-space-md">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${cfg.iconBg}`}
                  >
                    <span className="material-symbols-outlined text-base" aria-hidden="true">
                      {cfg.icon}
                    </span>
                  </div>
                  <div className="flex flex-col flex-1">
                    <div className="flex items-baseline gap-space-xs flex-wrap">
                      <span className="font-title-sm text-title-sm text-on-surface font-semibold">
                        {item.title}
                      </span>
                      <span className="font-label-sm text-label-sm text-secondary">
                        • {formatIndonesianDate(item.created_at)}
                      </span>
                    </div>
                    <p className="font-body-sm text-body-sm text-secondary mt-0.5">
                      {item.body}
                    </p>
                  </div>
                </div>

                {!item.is_read && onMarkOneRead && (
                  <button
                    type="button"
                    onClick={() => onMarkOneRead(item.id)}
                    className="px-2 py-1 rounded bg-surface-container-low hover:bg-primary-container hover:text-on-primary text-primary-container font-label-sm text-label-sm shrink-0 transition-colors cursor-pointer"
                  >
                    Tandai Dibaca
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
