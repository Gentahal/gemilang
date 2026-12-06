export default function Sidebar({
  activeNav = "dashboard",
  onNavChange,
  unreadCount = 0,
  institutionName = "Biro Teknologi & Sobat Podium",
}) {
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: "dashboard" },
    { id: "projects", label: "Projects & Lomba", icon: "folder_open" },
    { id: "kanban-board", label: "Matchmaking & Tim", icon: "view_kanban" },
    {
      id: "notifications",
      label: "Notifications",
      icon: "notifications",
      badge: unreadCount > 0 ? unreadCount : undefined,
    },
    { id: "user-management", label: "Profil & Akun JWT", icon: "group" },
  ];

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-surface z-50 flex flex-col justify-between shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      <div className="flex flex-col">
        {/* Brand Header */}
        <div className="h-16 px-space-md flex items-center gap-space-sm bg-surface">
          <img
            alt="GEMILANG Logo"
            className="h-9 w-9 object-cover rounded-md shadow-sm"
            src="/images/logo/logo-96.jpeg"
            width={36}
            height={36}
            fetchPriority="high"
            decoding="async"
          />
          <div className="flex flex-col">
            <span className="font-headline-md text-headline-md font-bold tracking-tight text-on-surface">
              GEMILANG
            </span>
            <span className="font-label-sm text-label-sm text-secondary uppercase tracking-wider">
              Enterprise PMS
            </span>
          </div>
        </div>

        {/* Agency Unit Badge */}
        <div className="px-space-md py-space-sm">
          <div className="px-space-sm py-space-xs rounded bg-surface-container-low flex items-center gap-space-xs">
            <span
              className="material-symbols-outlined text-sm text-secondary"
              aria-hidden="true"
            >
              domain
            </span>
            <span className="font-label-sm text-label-sm text-on-surface-variant truncate">
              {institutionName}
            </span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex flex-col gap-space-xs px-space-sm py-space-sm">
          {navItems.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavChange && onNavChange(item.id)}
                className={`flex items-center justify-between px-space-md py-space-sm rounded-lg transition-all group text-left cursor-pointer ${
                  isActive
                    ? "bg-primary-container text-on-primary font-title-sm shadow-sm"
                    : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
                }`}
              >
                <div className="flex items-center gap-space-sm">
                  <span
                    className={`material-symbols-outlined transition-colors ${
                      isActive
                        ? "text-on-primary"
                        : "text-on-surface-variant group-hover:text-on-surface"
                    }`}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span className="font-title-sm text-title-sm">{item.label}</span>
                </div>
                {item.badge !== undefined && (
                  <span
                    className={`px-space-xs py-0.5 rounded-full font-label-sm text-label-sm ${
                      isActive
                        ? "bg-white/20 text-on-primary"
                        : "bg-secondary-container text-on-secondary-fixed"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
