import {
  LayoutGrid,
  FolderKanban,
  CheckSquare,
  Clock,
  LogIn,
  X,
  Plus,
} from "lucide-react";
import { getInitials } from "../utils/projectUtils";

const NAV_ITEMS = [
  { id: "overview", label: "Ringkasan", icon: LayoutGrid },
  { id: "projects", label: "Proyek", icon: FolderKanban },
  { id: "tasks", label: "Papan Tugas", icon: CheckSquare },
  { id: "activity", label: "Aktivitas", icon: Clock },
];

export default function Sidebar({
  activeView,
  selectedProjectId,
  projects = [],
  currentUser,
  isOpenMobile,
  onCloseMobile,
  onNavigate,
  onSelectProject,
  onOpenNewProject,
  onOpenAuth,
}) {
  const sidebarBody = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200/80">
      {/* Brand */}
      <div className="h-14 px-4 flex items-center justify-between border-b border-slate-100 shrink-0">
        <button
          type="button"
          onClick={() => {
            onNavigate("overview");
            onCloseMobile?.();
          }}
          className="flex items-center gap-2.5 text-left cursor-pointer"
        >
          <img
            src="/images/logo/logo-96.jpeg"
            alt="GEMILANG"
            width={28}
            height={28}
            fetchPriority="high"
            decoding="async"
            className="w-7 h-7 rounded-lg object-cover ring-1 ring-slate-200"
          />
          <span className="text-[15px] font-semibold tracking-[-0.02em] text-slate-900">
            GEMILANG
          </span>
        </button>

        {isOpenMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Tutup navigasi"
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Primary Nav */}
      <div className="px-3 py-4 flex-1 overflow-y-auto flex flex-col gap-6">
        <nav aria-label="Navigasi utama" className="flex flex-col gap-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              activeView === item.id && !selectedProjectId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onNavigate(item.id);
                  onCloseMobile?.();
                }}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13.5px] font-medium transition-colors cursor-pointer ${
                  isActive
                    ? "bg-slate-100 text-slate-900"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? "text-indigo-600" : "text-slate-400"
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Quick Project Switcher */}
        <div className="flex flex-col gap-1.5">
          <div className="px-3 flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Proyek Anda
            </span>
            <button
              type="button"
              onClick={() => {
                onOpenNewProject?.();
                onCloseMobile?.();
              }}
              aria-label="Buat proyek baru"
              title="Proyek baru"
              className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {projects.length === 0 ? (
            <p className="px-3 py-1.5 text-xs text-slate-400">
              Belum ada proyek
            </p>
          ) : (
            <div className="flex flex-col gap-0.5">
              {projects.slice(0, 8).map((proj) => {
                const isSelected = selectedProjectId === proj.id;
                const dotColor =
                  proj.status === "Completed"
                    ? "bg-emerald-500"
                    : proj.status === "In Progress"
                      ? "bg-indigo-500"
                      : proj.status === "On Hold"
                        ? "bg-amber-500"
                        : "bg-slate-400";
                return (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => {
                      onSelectProject(proj.id);
                      onCloseMobile?.();
                    }}
                    className={`flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg text-[13px] transition-colors cursor-pointer text-left ${
                      isSelected
                        ? "bg-indigo-50 text-indigo-900 font-medium"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor}`}
                      />
                      <span className="truncate">{proj.name}</span>
                    </span>
                    <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                      {proj.progress ?? 0}%
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Account Footer */}
      <div className="p-3 border-t border-slate-100 shrink-0">
        <button
          type="button"
          onClick={() => {
            onOpenAuth?.();
            onCloseMobile?.();
          }}
          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer text-left"
        >
          {currentUser ? (
            <>
              <div className="w-8 h-8 rounded-full bg-slate-900 text-white text-xs font-semibold flex items-center justify-center shrink-0">
                {getInitials(currentUser.name)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium text-slate-900 truncate leading-tight">
                  {currentUser.name}
                </p>
                <p className="text-[11px] text-slate-500 truncate mt-0.5">
                  {currentUser.role}
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                <LogIn className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium text-slate-900 leading-tight">
                  Masuk / Daftar
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Sinkronisasi profil tim
                </p>
              </div>
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:block fixed left-0 top-0 bottom-0 w-60 z-30">
        {sidebarBody}
      </aside>

      {/* Mobile slide-over drawer */}
      {isOpenMobile && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onCloseMobile?.();
          }}
        >
          <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-[1px]" />
          <div className="relative w-64 max-w-[82vw] h-full z-10 shadow-xl">
            {sidebarBody}
          </div>
        </div>
      )}
    </>
  );
}
