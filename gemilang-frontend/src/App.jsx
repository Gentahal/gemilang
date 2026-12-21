import {
  useState,
  useEffect,
  useMemo,
  useCallback,
  lazy,
  Suspense,
} from "react";
import { RefreshCw, WifiOff, Loader2 } from "lucide-react";
import useDebouncedValue from "./hooks/useDebouncedValue";
import useRouter from "./hooks/useRouter";
import LandingPage from "./components/LandingPage";
import AuthPage from "./components/AuthPage";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import OverviewView from "./components/OverviewView";
import ProjectsView from "./components/ProjectsView";
import ProjectWorkspace from "./components/ProjectWorkspace";
import GlobalTasksView from "./components/GlobalTasksView";
import ActivityView from "./components/ActivityView";
import ToastStack from "./components/ui/ToastStack";
import FloatingMusicPlayer from "./components/FloatingMusicPlayer";
import { filterProjects } from "./utils/projectUtils";
import {
  API_URL,
  clearSession,
  getStoredToken,
  getStoredUser,
  fetchMe,
  fetchProjects,
  fetchProjectStats,
  fetchTasks,
  fetchActivities,
  fetchWorkspaceUsers,
  createProject,
  updateProject,
  deleteProject,
  createTask,
  bulkCreateTasks,
  updateTask,
  deleteTask,
} from "./services/api";

const ProjectModal = lazy(() => import("./components/ProjectModal"));
const TaskModal = lazy(() => import("./components/TaskModal"));
const AuthModal = lazy(() => import("./components/AuthModal"));
const ConfirmDialog = lazy(() => import("./components/ui/ConfirmDialog"));

const PUBLIC_PATHS = new Set(["/", "/login", "/register"]);

const VIEW_TITLES = {
  overview: "Ringkasan",
  projects: "Proyek",
  tasks: "Papan Tugas",
  activity: "Aktivitas",
};

function parseAuthenticatedRoute(pathname) {
  if (pathname.startsWith("/projects/")) {
    const id = decodeURIComponent(pathname.slice("/projects/".length));
    if (id) return { activeView: "projects", selectedProjectId: id };
  }
  if (pathname === "/projects") {
    return { activeView: "projects", selectedProjectId: null };
  }
  if (pathname === "/tasks") {
    return { activeView: "tasks", selectedProjectId: null };
  }
  if (pathname === "/activity") {
    return { activeView: "activity", selectedProjectId: null };
  }
  return { activeView: "overview", selectedProjectId: null };
}

async function fetchWorkspaceBundle(signal) {
  const [projectList, taskList, statsData, activityList, userList] =
    await Promise.all([
      fetchProjects({}, signal),
      fetchTasks({}, signal),
      fetchProjectStats(signal),
      fetchActivities({ limit: 40 }, signal),
      fetchWorkspaceUsers(signal).catch(() => []),
    ]);

  return {
    projects: Array.isArray(projectList) ? projectList : [],
    tasks: Array.isArray(taskList) ? taskList : [],
    stats: statsData || null,
    activities: Array.isArray(activityList) ? activityList : [],
    users: Array.isArray(userList) ? userList : [],
  };
}

export default function App() {
  const { pathname, navigate } = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [currentUser, setCurrentUser] = useState(() =>
    getStoredToken() ? getStoredUser() : null
  );
  const [authChecked, setAuthChecked] = useState(() => !getStoredToken());

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [activities, setActivities] = useState([]);
  const [workspaceUsers, setWorkspaceUsers] = useState([]);

  const [isLoading, setIsLoading] = useState(false);
  const [connectionError, setConnectionError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebouncedValue(searchQuery, 250);

  // Modals
  const [projectModalState, setProjectModalState] = useState({
    open: false,
    project: null,
  });
  const [taskModalState, setTaskModalState] = useState({
    open: false,
    task: null,
    defaultProjectId: "",
    defaultStatus: "To Do",
  });
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [confirmState, setConfirmState] = useState({
    open: false,
    title: "",
    description: "",
    onConfirm: null,
    isLoading: false,
  });

  // Toasts
  const [toasts, setToasts] = useState([]);

  const pushToast = useCallback((message, type = "success") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const applyWorkspaceBundle = useCallback((bundle) => {
    setProjects(bundle.projects);
    setTasks(bundle.tasks);
    setStats(bundle.stats);
    setActivities(bundle.activities);
    setWorkspaceUsers(bundle.users);
    setConnectionError(null);
  }, []);

  // 1. Verify existing JWT session once on initial mount
  useEffect(() => {
    if (!getStoredToken()) return;
    const controller = new AbortController();

    fetchMe(controller.signal)
      .then((user) => {
        setCurrentUser(user);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        clearSession();
        setCurrentUser(null);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setAuthChecked(true);
        }
      });

    return () => controller.abort();
  }, []);

  // 2. Enforce clean route redirects once auth state is known
  useEffect(() => {
    if (!authChecked) return;
    if (!currentUser && !PUBLIC_PATHS.has(pathname)) {
      navigate("/login", { replace: true });
    } else if (currentUser && PUBLIC_PATHS.has(pathname)) {
      navigate("/dashboard", { replace: true });
    }
  }, [authChecked, currentUser, pathname, navigate]);

  // 3. Load workspace data only when user is authenticated
  useEffect(() => {
    if (!authChecked || !currentUser) return;
    const controller = new AbortController();

    fetchWorkspaceBundle(controller.signal)
      .then((bundle) => applyWorkspaceBundle(bundle))
      .catch((err) => {
        if (err.name === "AbortError") return;
        setConnectionError(
          err.message ||
            `Tidak dapat terhubung ke server backend (${API_URL}).`
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [authChecked, currentUser, applyWorkspaceBundle]);

  const loadWorkspace = useCallback(async () => {
    setIsLoading(true);
    try {
      const bundle = await fetchWorkspaceBundle();
      applyWorkspaceBundle(bundle);
    } catch (err) {
      setConnectionError(
        err.message ||
          `Tidak dapat terhubung ke server backend (${API_URL}).`
      );
    } finally {
      setIsLoading(false);
    }
  }, [applyWorkspaceBundle]);

  const refreshQuietly = useCallback(async () => {
    try {
      const bundle = await fetchWorkspaceBundle();
      applyWorkspaceBundle(bundle);
    } catch {
      // Keep current state
    }
  }, [applyWorkspaceBundle]);

  const { activeView, selectedProjectId } = useMemo(
    () => parseAuthenticatedRoute(pathname),
    [pathname]
  );

  // Navigation inside authenticated workspace
  const handleNavigateView = (viewId) => {
    const map = {
      overview: "/dashboard",
      projects: "/projects",
      tasks: "/tasks",
      activity: "/activity",
    };
    navigate(map[viewId] || "/dashboard");
  };

  const handleSelectProject = (projectId) => {
    navigate(`/projects/${encodeURIComponent(projectId)}`);
  };

  const handleAuthSuccess = (user) => {
    setIsLoading(true);
    setCurrentUser(user);
    setAuthChecked(true);
    navigate("/dashboard", { replace: true });
    pushToast(`Selamat datang, ${user.name}.`, "success");
  };

  const handleProfileOrLogout = (user) => {
    if (!user) {
      setCurrentUser(null);
      setProjects([]);
      setTasks([]);
      setStats(null);
      setActivities([]);
      setConnectionError(null);
      setAuthModalOpen(false);
      navigate("/", { replace: true });
      return;
    }
    setCurrentUser(user);
    refreshQuietly();
  };

  // Project CRUD
  const handleSaveProject = async (payload) => {
    const editing = projectModalState.project;
    if (editing) {
      const updated = await updateProject(editing.id, payload);
      setProjects((prev) =>
        prev.map((p) => (p.id === updated.id ? updated : p))
      );
      pushToast(`Proyek "${updated.name}" diperbarui.`);
    } else {
      const created = await createProject(payload);
      setProjects((prev) => [created, ...prev]);
      navigate(`/projects/${encodeURIComponent(created.id)}`);
      pushToast(`Proyek "${created.name}" berhasil dibuat.`);
    }
    await refreshQuietly();
  };

  const handleUpdateProjectStatus = async (projectId, nextStatus) => {
    const prevProjects = projects;
    setProjects((prev) =>
      prev.map((p) => (p.id === projectId ? { ...p, status: nextStatus } : p))
    );
    try {
      await updateProject(projectId, { status: nextStatus });
      pushToast(`Status proyek diubah ke ${nextStatus}.`);
      await refreshQuietly();
    } catch (err) {
      setProjects(prevProjects);
      pushToast(err.message || "Gagal memperbarui status proyek.", "error");
    }
  };

  const requestDeleteProject = (project) => {
    setConfirmState({
      open: true,
      title: `Hapus proyek "${project.name}"?`,
      description:
        "Seluruh tugas di dalam proyek ini juga akan dihapus secara permanen. Tindakan ini tidak dapat dibatalkan.",
      isLoading: false,
      onConfirm: async () => {
        setConfirmState((s) => ({ ...s, isLoading: true }));
        try {
          await deleteProject(project.id);
          if (selectedProjectId === project.id) {
            navigate("/projects", { replace: true });
          }
          pushToast(`Proyek "${project.name}" dihapus.`);
          setConfirmState((s) => ({ ...s, open: false, isLoading: false }));
          await refreshQuietly();
        } catch (err) {
          setConfirmState((s) => ({ ...s, isLoading: false }));
          pushToast(err.message || "Gagal menghapus proyek.", "error");
        }
      },
    });
  };

  // Task CRUD & Optimistic Kanban Moves
  const handleSaveTask = async (payload, targetProjectId) => {
    const editing = taskModalState.task;
    if (editing) {
      const updated = await updateTask(editing.id, payload);
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      pushToast(`Tugas "${updated.title}" diperbarui.`);
    } else {
      const pid = targetProjectId || selectedProjectId;
      const created = await createTask(pid, payload);
      setTasks((prev) => [created, ...prev]);
      pushToast(`Tugas "${created.title}" ditambahkan.`);
    }
    await refreshQuietly();
  };

  const handleMoveTask = async (task, nextStatus) => {
    if (task.status === nextStatus) return;
    const prevTasks = tasks;
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t))
    );

    try {
      await updateTask(task.id, { status: nextStatus });
      pushToast(`"${task.title}" dipindahkan ke ${nextStatus}.`);
      await refreshQuietly();
    } catch (err) {
      setTasks(prevTasks);
      pushToast(err.message || "Gagal memindahkan tugas.", "error");
    }
  };

  const handleBulkAddTasks = async (projectId, draftTasks) => {
    const created = await bulkCreateTasks(projectId, draftTasks);
    pushToast(`${created.length} tugas dari draf AI ditambahkan ke proyek.`);
    await refreshQuietly();
  };

  const requestDeleteTask = (task) => {
    setTaskModalState((s) => ({ ...s, open: false }));
    setConfirmState({
      open: true,
      title: `Hapus tugas "${task.title}"?`,
      description: "Tugas ini akan dihapus secara permanen dari papan proyek.",
      isLoading: false,
      onConfirm: async () => {
        setConfirmState((s) => ({ ...s, isLoading: true }));
        try {
          await deleteTask(task.id);
          pushToast(`Tugas "${task.title}" dihapus.`);
          setConfirmState((s) => ({ ...s, open: false, isLoading: false }));
          await refreshQuietly();
        } catch (err) {
          setConfirmState((s) => ({ ...s, isLoading: false }));
          pushToast(err.message || "Gagal menghapus tugas.", "error");
        }
      },
    });
  };

  // Derived data for authenticated views
  const selectedProject = useMemo(
    () => projects.find((p) => p.id === selectedProjectId) || null,
    [projects, selectedProjectId]
  );

  const selectedProjectTasks = useMemo(
    () => tasks.filter((t) => t.projectId === selectedProjectId),
    [tasks, selectedProjectId]
  );

  const overviewProjects = useMemo(
    () => filterProjects(projects, debouncedSearch, "ALL"),
    [projects, debouncedSearch]
  );

  const topbarTitle = selectedProject
    ? selectedProject.name
    : VIEW_TITLES[activeView] || "GEMILANG by Gentahal";

  let pageContent;

  if (!authChecked) {
    // Loading state while checking stored JWT
    pageContent = (
      <div className="min-h-screen bg-[#F8F9FB] flex flex-col items-center justify-center gap-3 text-slate-500">
        <Loader2 className="w-5 h-5 animate-spin text-slate-700" />
        <span className="text-xs font-medium">Memeriksa sesi...</span>
      </div>
    );
  } else if (!currentUser) {
    // Public Guest Routes: Landing (/), Login (/login), Register (/register)
    if (pathname === "/login") {
      pageContent = (
        <AuthPage
          key="login"
          mode="login"
          onNavigate={navigate}
          onAuthSuccess={handleAuthSuccess}
        />
      );
    } else if (pathname === "/register") {
      pageContent = (
        <AuthPage
          key="register"
          mode="register"
          onNavigate={navigate}
          onAuthSuccess={handleAuthSuccess}
        />
      );
    } else {
      pageContent = <LandingPage onNavigate={navigate} />;
    }
  } else {
    pageContent = (
      <div className="min-h-screen bg-[#F8F9FB] text-slate-900">
        <Sidebar
          activeView={activeView}
          selectedProjectId={selectedProjectId}
          projects={projects}
          currentUser={currentUser}
          isOpenMobile={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onNavigate={handleNavigateView}
          onSelectProject={handleSelectProject}
          onOpenNewProject={() =>
            setProjectModalState({ open: true, project: null })
          }
          onOpenAuth={() => setAuthModalOpen(true)}
        />

        <div className="lg:pl-60 flex flex-col min-h-screen">
          <Topbar
            title={topbarTitle}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onOpenNewProject={() =>
              setProjectModalState({ open: true, project: null })
            }
          />

          <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-28 sm:pb-24">
            {connectionError && (
              <div
                role="alert"
                className="mb-6 px-4 py-3 rounded-xl bg-amber-50 border border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 text-xs text-amber-900">
                  <WifiOff className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>{connectionError}</span>
                </div>
                <button
                  type="button"
                  onClick={() => loadWorkspace()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-amber-200 text-xs font-medium text-amber-900 hover:bg-amber-100/60 self-start sm:self-auto cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Coba Lagi</span>
                </button>
              </div>
            )}

            {selectedProject ? (
              <ProjectWorkspace
                project={selectedProject}
                tasks={selectedProjectTasks}
                searchQuery={debouncedSearch}
                onBack={() => navigate("/projects")}
                onUpdateProjectStatus={handleUpdateProjectStatus}
                onEditProject={(proj) =>
                  setProjectModalState({ open: true, project: proj })
                }
                onDeleteProject={requestDeleteProject}
                onOpenNewTask={(defaultStatus = "To Do") =>
                  setTaskModalState({
                    open: true,
                    task: null,
                    defaultProjectId: selectedProject.id,
                    defaultStatus,
                  })
                }
                onSelectTask={(task) =>
                  setTaskModalState({
                    open: true,
                    task,
                    defaultProjectId: task.projectId,
                    defaultStatus: task.status,
                  })
                }
                onMoveTask={handleMoveTask}
                onBulkAddTasks={handleBulkAddTasks}
                onNotify={pushToast}
              />
            ) : activeView === "overview" ? (
              <OverviewView
                currentUser={currentUser}
                projects={overviewProjects}
                tasks={tasks}
                stats={stats}
                activities={activities}
                isLoading={isLoading}
                onSelectProject={handleSelectProject}
                onNavigate={handleNavigateView}
                onOpenNewProject={() =>
                  setProjectModalState({ open: true, project: null })
                }
                onSelectTask={(task) =>
                  setTaskModalState({
                    open: true,
                    task,
                    defaultProjectId: task.projectId,
                    defaultStatus: task.status,
                  })
                }
              />
            ) : activeView === "projects" ? (
              <ProjectsView
                projects={projects}
                searchQuery={debouncedSearch}
                isLoading={isLoading}
                onSelectProject={handleSelectProject}
                onOpenNewProject={() =>
                  setProjectModalState({ open: true, project: null })
                }
                onEditProject={(proj) =>
                  setProjectModalState({ open: true, project: proj })
                }
                onDeleteProject={requestDeleteProject}
              />
            ) : activeView === "tasks" ? (
              <GlobalTasksView
                tasks={tasks}
                projects={projects}
                searchQuery={debouncedSearch}
                onMoveTask={handleMoveTask}
                onSelectTask={(task) =>
                  setTaskModalState({
                    open: true,
                    task,
                    defaultProjectId: task.projectId,
                    defaultStatus: task.status,
                  })
                }
                onOpenNewTask={(defaultStatus = "To Do", projectId = "") =>
                  setTaskModalState({
                    open: true,
                    task: null,
                    defaultProjectId: projectId,
                    defaultStatus,
                  })
                }
              />
            ) : (
              <ActivityView activities={activities} projects={projects} />
            )}
          </main>
        </div>

        {/* Lazy-loaded Modals */}
        {projectModalState.open && (
          <Suspense fallback={null}>
            <ProjectModal
              isOpen={projectModalState.open}
              project={projectModalState.project}
              defaultOwner={currentUser?.name || ""}
              onClose={() =>
                setProjectModalState({ open: false, project: null })
              }
              onSubmit={handleSaveProject}
            />
          </Suspense>
        )}

        {taskModalState.open && (
          <Suspense fallback={null}>
            <TaskModal
              isOpen={taskModalState.open}
              task={taskModalState.task}
              projects={projects}
              defaultProjectId={taskModalState.defaultProjectId}
              defaultStatus={taskModalState.defaultStatus}
              workspaceUsers={workspaceUsers}
              onClose={() =>
                setTaskModalState({
                  open: false,
                  task: null,
                  defaultProjectId: "",
                  defaultStatus: "To Do",
                })
              }
              onSubmit={handleSaveTask}
              onRequestDelete={requestDeleteTask}
            />
          </Suspense>
        )}

        {authModalOpen && (
          <Suspense fallback={null}>
            <AuthModal
              isOpen={authModalOpen}
              currentUser={currentUser}
              onClose={() => setAuthModalOpen(false)}
              onAuthChange={handleProfileOrLogout}
              onNotify={pushToast}
            />
          </Suspense>
        )}

        {confirmState.open && (
          <Suspense fallback={null}>
            <ConfirmDialog
              isOpen={confirmState.open}
              title={confirmState.title}
              description={confirmState.description}
              isLoading={confirmState.isLoading}
              onConfirm={confirmState.onConfirm}
              onCancel={() =>
                setConfirmState((s) => ({ ...s, open: false }))
              }
            />
          </Suspense>
        )}
      </div>
    );
  }

  return (
    <>
      {pageContent}
      <FloatingMusicPlayer />
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
