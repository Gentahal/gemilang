export default function Navbar({
  searchQuery = "",
  onSearchChange,
  unreadCount = 0,
  isApiConnected = false,
  onOpenAuthModal,
  user = {
    name: "Ucup Pratama",
    role: "Universitas Indonesia",
    avatar: "/images/avatar.jpeg",
  },
}) {
  return (
    <header className="fixed top-0 left-64 right-0 h-16 bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-40">
      <div className="h-16 w-full px-gutter-desktop flex items-center justify-between gap-space-md">
        {/* Search Bar */}
        <div className="flex items-center flex-1 max-w-lg">
          <div className="relative w-full">
            <label htmlFor="global-search-input" className="sr-only">
              Cari proyek, kompetisi, partner, atau tim
            </label>
            <span
              className="material-symbols-outlined absolute left-space-sm top-1/2 -translate-y-1/2 text-secondary"
              aria-hidden="true"
            >
              search
            </span>
            <input
              id="global-search-input"
              name="q"
              className="w-full h-9 pl-10 pr-space-md rounded-md bg-background text-on-surface font-body-md text-body-md placeholder-secondary focus:outline-none focus:ring-2 focus:ring-primary-container transition-all"
              placeholder="Cari proyek, kompetisi, atau penyelenggara... [Ctrl+K]"
              type="search"
              spellCheck={false}
              autoCorrect="off"
              autoCapitalize="off"
              enterKeyHint="search"
              value={searchQuery}
              onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
            />
            <kbd className="absolute right-space-sm top-1/2 -translate-y-1/2 px-space-xs py-0.5 rounded bg-surface text-secondary font-label-sm text-label-sm shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
              Ctrl+K
            </kbd>
          </div>
        </div>

        {/* Right Section Actions & Profile */}
        <div className="flex items-center gap-space-md">
          {/* API Connection Chip */}
          <div className="hidden xl:flex items-center gap-space-xs px-space-sm py-1.5 rounded-md bg-surface-container-low text-on-surface-variant">
            <span
              className={`w-2 h-2 rounded-full ${
                isApiConnected ? "bg-status-done" : "bg-priority-medium"
              }`}
            ></span>
            <span className="font-label-md text-label-md font-medium text-on-surface">
              {isApiConnected ? "API be-sobatpodium" : "Fallback Mode"}
            </span>
            <span className="text-outline-variant font-label-sm">•</span>
            <span className="font-label-sm text-label-sm text-secondary">
              {user.location || "Depok, ID"}
            </span>
          </div>

          <div className="h-6 w-px bg-border hidden xl:block"></div>

          {/* Notifications Button */}
          <button
            className="relative p-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition-colors cursor-pointer"
            type="button"
            aria-label={`Notifikasi (${unreadCount} belum dibaca)`}
            title="Notifikasi"
            onClick={onOpenAuthModal}
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              notifications
            </span>
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 min-w-4 h-4 px-1 rounded-full bg-priority-urgent text-white text-[10px] font-bold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Switch User / Auth Button */}
          <button
            className="p-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition-colors cursor-pointer"
            type="button"
            aria-label="Pengaturan Sesi & Akun JWT"
            title="Kelola Sesi JWT & Akun"
            onClick={onOpenAuthModal}
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              manage_accounts
            </span>
          </button>

          <div className="h-6 w-px bg-border"></div>

          {/* Profile User Info */}
          <button
            type="button"
            onClick={onOpenAuthModal}
            className="flex items-center gap-space-sm cursor-pointer group text-left"
          >
            <img
              alt={user.name}
              className="w-8 h-8 rounded-full object-cover shadow-[0_1px_8px_rgba(0,0,0,0.04)] group-hover:ring-2 group-hover:ring-primary-container transition-all"
              src={user.avatar}
              width={32}
              height={32}
              decoding="async"
            />
            <div className="hidden sm:flex flex-col text-left">
              <span className="font-title-sm text-title-sm text-on-surface font-medium leading-none">
                {user.name}
              </span>
              <span className="font-label-sm text-label-sm text-secondary leading-tight mt-0.5 truncate max-w-[150px]">
                {user.role}
              </span>
            </div>
            <span
              className="material-symbols-outlined text-secondary text-sm group-hover:text-on-surface transition-colors"
              aria-hidden="true"
            >
              expand_more
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
