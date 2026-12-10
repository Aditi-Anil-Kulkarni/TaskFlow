
import { useEffect, useState } from "react";

import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Columns3,
  CalendarDays,
  Users,
  Activity,
  Search,
  Menu,
  X,
  Undo2,
  Redo2,
  LogOut,
  LockKeyhole,
  User,
} from "lucide-react";

import Projects from "./pages/Projects";
import Tasks from "./pages/Tasks";
import Kanban from "./pages/Kanban";
import Calendar from "./pages/Calendar";
import TeamMembers from "./pages/TeamMembers";
import ActivityPage from "./pages/Activity";
import Dashboard from "./pages/Dashboard";

import { useTaskStore } from "./store/taskStore";

import NotificationCenter, {
  TeamPresence,
} from "./components/NotificationCenter";

import "./App.css";

type Role = "Admin" | "Project Manager" | "Team Member";

type UserSession = {
  name: string;
  role: Role;
};

const SESSION_KEY = "taskflow-session";

const allNavigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Projects", icon: FolderKanban },
  { name: "My Tasks", icon: CheckSquare },
  { name: "Kanban Board", icon: Columns3 },
  { name: "Calendar", icon: CalendarDays },
  { name: "Team Members", icon: Users },
  { name: "Activity", icon: Activity },
];

const rolePermissions: Record<Role, string[]> = {
  Admin: [
    "Dashboard",
    "Projects",
    "My Tasks",
    "Kanban Board",
    "Calendar",
    "Team Members",
    "Activity",
  ],
  "Project Manager": [
    "Dashboard",
    "Projects",
    "My Tasks",
    "Kanban Board",
    "Calendar",
    "Team Members",
    "Activity",
  ],
  "Team Member": [
    "Dashboard",
    "My Tasks",
    "Kanban Board",
    "Calendar",
    "Activity",
  ],
};

function LoginScreen({
  onLogin,
}: {
  onLogin: (session: UserSession) => void;
}) {
  const [name, setName] = useState("Aditi Kulkarni");
  const [role, setRole] = useState<Role>("Admin");

  const handleLogin = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim()) {
      alert("Please enter your name.");
      return;
    }

    onLogin({ name: name.trim(), role });
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        background: "linear-gradient(135deg, #f4f1ff, #f8faff, #eef7ff)",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "430px",
          padding: "38px",
          borderRadius: "20px",
          background: "#fff",
          boxShadow: "0 18px 60px rgba(42,35,90,0.12)",
        }}
      >
        <div
          style={{
            width: "54px",
            height: "54px",
            borderRadius: "15px",
            background: "#7158e2",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "22px",
          }}
        >
          <CheckSquare size={28} />
        </div>

        <h1 style={{ fontSize: "29px", color: "#242238", marginBottom: "8px" }}>
          Welcome to TaskFlow
        </h1>
        <p style={{ color: "#858397", marginBottom: "28px" }}>
          Sign in to manage projects and collaborate with your team.
        </p>

        <form onSubmit={handleLogin}>
          <label style={{ display: "block", fontWeight: 600, marginBottom: "8px" }}>
            <User size={15} /> Your name
          </label>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Enter your name"
            required
            style={{
              width: "100%",
              padding: "13px",
              border: "1px solid #e5e3ed",
              borderRadius: "9px",
              marginBottom: "20px",
              boxSizing: "border-box",
            }}
          />

          <label style={{ display: "block", fontWeight: 600, marginBottom: "8px" }}>
            <LockKeyhole size={15} /> Select your role
          </label>
          <select
            value={role}
            onChange={(event) => setRole(event.target.value as Role)}
            style={{
              width: "100%",
              padding: "13px",
              border: "1px solid #e5e3ed",
              borderRadius: "9px",
              marginBottom: "24px",
              background: "#fff",
              boxSizing: "border-box",
            }}
          >
            <option value="Admin">Admin</option>
            <option value="Project Manager">Project Manager</option>
            <option value="Team Member">Team Member</option>
          </select>

          <button
            type="submit"
            style={{
              width: "100%",
              padding: "14px",
              border: "none",
              borderRadius: "9px",
              background: "#7158e2",
              color: "#fff",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Sign In to TaskFlow →
          </button>
        </form>

        <p style={{ fontSize: "12px", color: "#9996a8", textAlign: "center", marginTop: "22px" }}>
          Demo authentication · Choose a role to explore
        </p>
      </div>
    </div>
  );
}

function App() {
  const [session, setSession] = useState<UserSession | null>(() => {
    try {
      const saved = localStorage.getItem(SESSION_KEY);
      return saved ? (JSON.parse(saved) as UserSession) : null;
    } catch {
      return null;
    }
  });

  const [activePage, setActivePage] = useState("Dashboard");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [search, setSearch] = useState("");

  const undo = useTaskStore((state) => state.undo);
  const redo = useTaskStore((state) => state.redo);
  const canUndo = useTaskStore((state) => state.canUndo);
  const canRedo = useTaskStore((state) => state.canRedo);

  const allowedPages = session ? rolePermissions[session.role] : [];
  const navigation = allNavigation.filter((item) =>
    allowedPages.includes(item.name)
  );

  useEffect(() => {
    if (session) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  }, [session]);

  useEffect(() => {
    const handleKeyboardShortcut = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;

      const isTyping =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT" ||
        target?.isContentEditable;

      if (isTyping || !(event.ctrlKey || event.metaKey)) return;

      if (event.key.toLowerCase() === "z" && event.shiftKey) {
        event.preventDefault();
        redo();
      } else if (event.key.toLowerCase() === "z") {
        event.preventDefault();
        undo();
      } else if (event.key.toLowerCase() === "y") {
        event.preventDefault();
        redo();
      }
    };

    window.addEventListener("keydown", handleKeyboardShortcut);
    return () => window.removeEventListener("keydown", handleKeyboardShortcut);
  }, [undo, redo]);

  const handleLogin = (newSession: UserSession) => {
    setSession(newSession);
    setActivePage("Dashboard");
  };

  const handleLogout = () => {
    setSession(null);
    setActivePage("Dashboard");
    setMobileMenu(false);
  };

  const openPage = (page: string) => {
    if (allowedPages.includes(page)) {
      setActivePage(page);
      setMobileMenu(false);
    }
  };

  if (!session) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-logo">
            <CheckSquare size={23} />
          </div>
          <span>
            Task<span className="brand-accent">Flow</span>
          </span>
          <button
            className="mobile-close"
            onClick={() => setMobileMenu(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="workspace-label">
          WORKSPACE · {session.role.toUpperCase()}
        </div>

        <nav className="sidebar-nav">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${activePage === item.name ? "active" : ""}`}
                onClick={() => openPage(item.name)}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon">✦</div>
            <h4>Boost your productivity</h4>
            <p>Keep your team organized and accomplish more together.</p>
            {allowedPages.includes("Projects") && (
              <button onClick={() => openPage("Projects")}>
                Explore workspace
              </button>
            )}
          </div>

          <div className="profile">
            <div className="avatar avatar-purple">
              {session.name
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div className="profile-info">
              <strong>{session.name}</strong>
              <span>{session.role}</span>
            </div>
            <button
              type="button"
              title="Log out"
              aria-label="Log out"
              onClick={handleLogout}
              style={{
                border: "none",
                background: "transparent",
                color: "#77758a",
                cursor: "pointer",
                padding: "6px",
              }}
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      {mobileMenu && (
        <div
          className="mobile-overlay"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu"
              onClick={() => setMobileMenu(true)}
            >
              <Menu size={22} />
            </button>
            <div className="breadcrumb">
              Workspace <span>/</span>
              <strong>{activePage}</strong>
            </div>
          </div>

          <div className="topbar-right">
            <button
              type="button"
              title="Undo (Ctrl + Z)"
              aria-label="Undo"
              disabled={!canUndo}
              onClick={undo}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "9px 11px",
                border: "1px solid #e9e8f0",
                borderRadius: "9px",
                background: "#fff",
                color: canUndo ? "#55536a" : "#c4c2ce",
                cursor: canUndo ? "pointer" : "not-allowed",
                opacity: canUndo ? 1 : 0.5,
              }}
            >
              <Undo2 size={17} />
              <span>Undo</span>
            </button>

            <button
              type="button"
              title="Redo (Ctrl + Y)"
              aria-label="Redo"
              disabled={!canRedo}
              onClick={redo}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "9px 11px",
                border: "1px solid #e9e8f0",
                borderRadius: "9px",
                background: "#fff",
                color: canRedo ? "#55536a" : "#c4c2ce",
                cursor: canRedo ? "pointer" : "not-allowed",
                opacity: canRedo ? 1 : 0.5,
              }}
            >
              <Redo2 size={17} />
              <span>Redo</span>
            </button>

            <TeamPresence />

            <div className="search-box">
              <Search size={17} />
              <input
                placeholder="Search anything..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <kbd>⌘ K</kbd>
            </div>

            <NotificationCenter />

            <div className="avatar avatar-purple top-avatar">
              {session.name
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </div>
          </div>
        </header>

        {activePage === "Dashboard" ? (
          <Dashboard
            userName={session.name}
            onNavigate={openPage}
          />
        ) : activePage === "Projects" && allowedPages.includes("Projects") ? (
          <Projects />
        ) : activePage === "My Tasks" ? (
          <Tasks />
        ) : activePage === "Kanban Board" ? (
          <Kanban />
        ) : activePage === "Calendar" ? (
          <Calendar />
        ) : activePage === "Team Members" &&
          allowedPages.includes("Team Members") ? (
          <TeamMembers />
        ) : activePage === "Activity" ? (
          <ActivityPage />
        ) : (
          <div className="placeholder-page">
            <div className="placeholder-icon">
              <LayoutDashboard size={30} />
            </div>
            <h2>Page not available</h2>
            <p>Your current role does not have access to this section.</p>
            <button
              className="primary-button"
              onClick={() => openPage("Dashboard")}
            >
              Back to Dashboard
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
