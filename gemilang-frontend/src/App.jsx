import { useState, useEffect, useMemo, lazy, Suspense } from "react";
import useDebouncedValue from "./hooks/useDebouncedValue";
import { filterProjects, computeDashboardStats } from "./utils/projectUtils";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import DashboardStats from "./components/DashboardStats";
import ProjectList from "./components/ProjectList";
import AiAssistantWidget from "./components/AiAssistantWidget";
import ActivityLog from "./components/ActivityLog";
import WeatherWidget from "./components/WeatherWidget";

// Code splitting: komponen besar dimuat saat dibutuhkan, bukan di bundle awal.
const ProjectForm = lazy(() => import("./components/ProjectForm"));
const ExternalTaskSync = lazy(() => import("./components/ExternalTaskSync"));
const AuthProfileModal = lazy(() => import("./components/AuthProfileModal"));
import {
  checkApiHealth,
  ensureAuthenticated,
  fetchMyProfile,
  fetchMasterSkills,
  fetchMasterCategories,
  fetchCompetitions,
  fetchRecommendedCompetitions,
  fetchMatchmakingPartners,
  fetchMyTeams,
  fetchNotifications,
  toggleSaveCompetition,
  markNotificationRead,
  markAllNotificationsRead,
  mapCompetitionToProject,
} from "./services/api";

const INITIAL_PROJECTS = [
  {
    id: 1,
    name: "Portal Pelayanan Publik Terpadu",
    status: "In Progress",
    deadline: "31 Des 2026",
    progress: 78,
    milestone: "14 dari 20 Sprint Selesai",
    icon: "account_balance",
    iconBg: "bg-primary-container/10",
    iconColor: "text-primary-container",
    members: [
      {
        name: "Fatimah Zahra",
        avatar:
          "https://ui-avatars.com/api/?name=Fatimah+Zahra&background=2563EB&color=fff",
      },
      {
        name: "Rian Hidayat",
        avatar:
          "https://ui-avatars.com/api/?name=Rian+Hidayat&background=059669&color=fff",
      },
    ],
  },
];

async function requestDashboardBundle(signal) {
  const healthRes = await checkApiHealth(signal);
  await ensureAuthenticated();

  const [
    profile,
    skills,
    cats,
    compRes,
    recComps,
    matchRes,
    teams,
    notifRes,
  ] = await Promise.all([
    fetchMyProfile(signal),
    fetchMasterSkills(signal),
    fetchMasterCategories(signal),
    fetchCompetitions({ page: 1, limit: 25 }, signal),
    fetchRecommendedCompetitions(signal),
    fetchMatchmakingPartners({}, signal),
    fetchMyTeams(signal),
    fetchNotifications(signal),
  ]);

  const mappedProjects = (compRes.items || []).map((comp) =>
    mapCompetitionToProject(comp, teams, profile)
  );

  return {
    health: healthRes?.data || { status: "healthy" },
    profile,
    skills,
    cats,
    recComps,
    partners: matchRes.partners || [],
    teams,
    notifRes,
    mappedProjects,
  };
}

export default function App() {
  const [projects, setProjects] = useState([]);
  const [isLoadingProjects, setIsLoadingProjects] = useState(true);
  const [isApiConnected, setIsApiConnected] = useState(false);
  const [healthStatus, setHealthStatus] = useState(null);

  const [currentUser, setCurrentUser] = useState(null);
  const [masterSkills, setMasterSkills] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("ALL");

  const [recommendedCompetitions, setRecommendedCompetitions] = useState([]);
  const [recommendedPartners, setRecommendedPartners] = useState([]);
  const [myTeams, setMyTeams] = useState([]);
  const [notificationState, setNotificationState] = useState({
    unread_count: 0,
    upcoming_deadlines: [],
    notifications: [],
  });

  const [activeNav, setActiveNav] = useState("dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [syncTrigger, setSyncTrigger] = useState(0);

  const applyDashboardBundle = (bundle) => {
    setHealthStatus(bundle.health);
    setCurrentUser(bundle.profile);
    setMasterSkills(bundle.skills);
    setCategories(bundle.cats);
    setRecommendedCompetitions(bundle.recComps);
    setRecommendedPartners(bundle.partners);
    setMyTeams(bundle.teams);
    setNotificationState(bundle.notifRes);
    setProjects(bundle.mappedProjects);
    setIsApiConnected(true);
  };

  const loadDashboardFromApi = async () => {
    setIsLoadingProjects(true);
    try {
      const bundle = await requestDashboardBundle();
      applyDashboardBundle(bundle);
    } catch {
      setIsApiConnected(false);
      setProjects((prev) => (prev.length > 0 ? prev : INITIAL_PROJECTS));
    } finally {
      setIsLoadingProjects(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();

    requestDashboardBundle(controller.signal)
      .then((bundle) => {
        applyDashboardBundle(bundle);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setIsApiConnected(false);
        setProjects((prev) => (prev.length > 0 ? prev : INITIAL_PROJECTS));
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoadingProjects(false);
        }
      });

    return () => controller.abort();
  }, [syncTrigger]);

  // Menambahkan project / kompetisi baru
  const handleAddProject = async () => {
    await loadDashboardFromApi();
  };

  // Toggle simpan/bookmark kompetisi ke API (POST /api/v1/competitions/:id/save)
  const handleToggleSaveProject = async (projectId) => {
    try {
      const res = await toggleSaveCompetition(projectId);
      setProjects((prev) =>
        prev.map((p) =>
          p.id === projectId ? { ...p, is_saved: Boolean(res?.is_saved) } : p
        )
      );
    } catch {
      // Ignore error
    }
  };

  // Menghapus project dari daftar tampilan lokal
  const handleDeleteProject = (projectId) => {
    setProjects((prev) => prev.filter((p) => p.id !== projectId));
  };

  // Muat ulang data dari server API
  const handleResetMock = () => {
    loadDashboardFromApi();
  };

  // Tandai 1 notifikasi sudah dibaca (PATCH /api/v1/notifications/:id/read)
  const handleMarkOneNotificationRead = async (notifId) => {
    try {
      await markNotificationRead(notifId);
      const updatedNotifs = await fetchNotifications();
      setNotificationState(updatedNotifs);
    } catch {
      // Ignore
    }
  };

  // Tandai semua notifikasi sudah dibaca (PATCH /api/v1/notifications/read-all)
  const handleMarkAllNotificationsRead = async () => {
    try {
      await markAllNotificationsRead();
      const updatedNotifs = await fetchNotifications();
      setNotificationState(updatedNotifs);
    } catch {
      // Ignore
    }
  };

  const handleNavChange = (navId) => {
    setActiveNav(navId);
    if (navId === "user-management") {
      setIsAuthModalOpen(true);
    }
  };

  // Filter list project berdasarkan search query & kategori
  // Optimisasi: debounce input pencarian + useMemo agar filter tidak dihitung
  // ulang di setiap ketikan / render yang tidak terkait.
  const debouncedQuery = useDebouncedValue(searchQuery, 300);
  const filteredProjects = useMemo(
    () => filterProjects(projects, debouncedQuery, selectedCategory),
    [projects, debouncedQuery, selectedCategory]
  );

  // Statistik dinamis dari data API be-sobatpodium
  const {
    totalProjects: totalProjectsCount,
    totalTasks: totalTasksCount,
    completedTasks: completedTasksCount,
    criticalTasks: criticalTasksCount,
  } = useMemo(
    () =>
      computeDashboardStats({
        projects,
        masterSkills,
        recommendedPartners,
        myTeams,
        currentUser,
        notificationState,
      }),
    [projects, masterSkills, recommendedPartners, myTeams, currentUser, notificationState]
  );

  const navbarUser = currentUser
    ? {
        name: currentUser.full_name,
        role: `${currentUser.institution || "Sobat Podium"} • ${
          currentUser.major || "Member"
        }`,
        location: currentUser.location_name || "Depok, ID",
        avatar:
          currentUser.avatar_url ||
          `https://ui-avatars.com/api/?name=${encodeURIComponent(
            currentUser.full_name
          )}&background=2563EB&color=fff`,
      }
    : {
        name: "Ucup Pratama",
        role: "Universitas Indonesia • Ilmu Komputer",
        location: "Depok, Jawa Barat",
        avatar:
          "https://ui-avatars.com/api/?name=Ucup+Pratama&background=2563EB&color=fff",
      };

  return (
    <div className="min-h-screen bg-background font-body-md text-body-md text-on-surface antialiased">
      {/* 1. Komponen Sidebar Navigasi Kiri */}
      <Sidebar
        activeNav={activeNav}
        onNavChange={handleNavChange}
        unreadCount={notificationState.unread_count}
        institutionName={
          currentUser?.institution || "Biro Teknologi & Sobat Podium"
        }
      />

      {/* Main Layout Wrapper dengan Offset Sidebar (pl-64) */}
      <div className="pl-64">
        {/* 2. Komponen Navbar / Header Atas */}
        <Navbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          unreadCount={notificationState.unread_count}
          isApiConnected={isApiConnected}
          onOpenAuthModal={() => setIsAuthModalOpen(true)}
          user={navbarUser}
        />

        {/* Konten Utama Aplikasi */}
        <main className="relative pt-16 w-full min-h-screen bg-background">
          <div className="flex flex-col w-full">
            <div className="w-full max-w-7xl mx-auto px-gutter py-space-lg flex flex-col gap-space-xl">
              {/* Top Action / Context Header */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md">
                <div className="flex flex-col gap-space-xs">
                  <div className="flex items-center gap-space-xs flex-wrap">
                    <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
                      Dashboard Operasional &amp; Kolaborasi Tim
                    </span>
                    <span className="text-outline-variant font-label-sm">•</span>
                    <span className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1">
                      <span
                        className="material-symbols-outlined text-sm text-secondary"
                        aria-hidden="true"
                      >
                        verified_user
                      </span>
                      {currentUser?.institution || "Universitas Indonesia"} (
                      {currentUser?.email || "ucup@sobatpodium.id"})
                    </span>
                  </div>
                  <h1 className="font-headline-lg text-headline-lg font-bold text-on-surface tracking-tight">
                    Selamat Datang Kembali, {navbarUser.name}
                  </h1>
                  <p className="font-body-md text-body-md text-secondary">
                    Monitoring terpusat kompetisi, rekomendasi partner matchmaking, pembentukan tim, dan notifikasi dari API be-sobatpodium.
                  </p>
                </div>

                <div className="flex items-center flex-wrap gap-space-sm">
                  {/* Tombol Kelola Sesi JWT / Ganti Akun */}
                  <button
                    onClick={() => setIsAuthModalOpen(true)}
                    className="flex items-center gap-space-xs px-space-md py-2 rounded-lg bg-ai-surface text-ai-accent font-title-sm text-title-sm shadow-sm hover:bg-ai-border/40 transition-colors cursor-pointer"
                    type="button"
                  >
                    <span
                      className="material-symbols-outlined text-ai-accent text-lg"
                      aria-hidden="true"
                    >
                      shield_person
                    </span>
                    <span>Akun JWT &amp; Profil</span>
                  </button>

                  {/* Tombol Buat Project / Kompetisi (Membuka Form Tambah Data ke API) */}
                  <button
                    onClick={() => setIsFormOpen(true)}
                    className="flex items-center gap-space-xs px-space-md py-2 rounded-lg bg-primary-container text-on-primary font-title-sm text-title-sm shadow-sm hover:bg-primary transition-colors cursor-pointer"
                    type="button"
                  >
                    <span
                      className="material-symbols-outlined text-lg"
                      aria-hidden="true"
                    >
                      add
                    </span>
                    <span>Tambah Kompetisi / Project</span>
                  </button>
                </div>
              </div>

              {/* 3. Komponen Ringkasan Statistik Data (4 Kartu Eksekutif) */}
              <DashboardStats
                totalProjects={totalProjectsCount}
                totalTasks={totalTasksCount}
                completedTasks={completedTasksCount}
                criticalTasks={criticalTasksCount}
              />

              {/* Middle Section: Daftar Project / Kompetisi Prioritas & AI Matchmaking Widget */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
                {/* 4. Komponen Daftar Data Proyek & Kompetisi (/api/v1/competitions) */}
                <ProjectList
                  projects={filteredProjects}
                  isLoading={isLoadingProjects}
                  isApiConnected={isApiConnected}
                  selectedCategory={selectedCategory}
                  categories={categories}
                  onSelectCategory={setSelectedCategory}
                  onDeleteProject={handleDeleteProject}
                  onToggleSaveProject={handleToggleSaveProject}
                  onOpenForm={() => setIsFormOpen(true)}
                  onResetMock={handleResetMock}
                />

                {/* 5. Komponen AI & Matchmaking Staging Widget */}
                <AiAssistantWidget
                  recommendedCompetitions={recommendedCompetitions}
                  recommendedPartners={recommendedPartners}
                  onDataMutated={() => setSyncTrigger((n) => n + 1)}
                />
              </div>

              {/* Section Konsumsi REST API be-sobatpodium (GET, Loading/Error/Success, Render List, & POST) */}
              <Suspense fallback={<div className="h-64 rounded-xl bg-surface-container-low/40" />}>
                <ExternalTaskSync
                  onDataMutated={() => setSyncTrigger((n) => n + 1)}
                />
              </Suspense>

              {/* Bottom Section: Notifications / Activity Log & Geo/Cloud API Status */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
                {/* 6. Komponen Activity Log & Notifications (/api/v1/notifications) */}
                <ActivityLog
                  notifications={notificationState.notifications}
                  upcomingDeadlines={notificationState.upcoming_deadlines}
                  unreadCount={notificationState.unread_count}
                  onMarkOneRead={handleMarkOneNotificationRead}
                  onMarkAllRead={handleMarkAllNotificationsRead}
                />

                {/* 7. Komponen Geo & Cloud Health Widget (/api/v1/health) */}
                <WeatherWidget
                  healthStatus={healthStatus}
                  currentUser={currentUser}
                  nearestCompetition={projects[0] || null}
                />
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* 8. Komponen Form Tambah Data Kompetisi/Project (POST /api/v1/competitions) */}
      {isFormOpen && (
        <Suspense fallback={null}>
          <ProjectForm
            isOpen={isFormOpen}
            onClose={() => setIsFormOpen(false)}
            onAddProject={handleAddProject}
            masterSkills={masterSkills}
          />
        </Suspense>
      )}

      {/* 9. Modal Sesi Autentikasi JWT & Profil (be-sobatpodium + Supabase Avatar) */}
      {isAuthModalOpen && (
        <Suspense fallback={null}>
          <AuthProfileModal
            isOpen={isAuthModalOpen}
            onClose={() => setIsAuthModalOpen(false)}
            currentUser={currentUser}
            onSessionUpdated={() => setSyncTrigger((n) => n + 1)}
          />
        </Suspense>
      )}
    </div>
  );
}
