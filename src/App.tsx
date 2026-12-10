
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
  UserRound,
  Mail,
  Phone,
  Briefcase,
  Building2,
  Save,
  Pencil,
  ArrowLeft,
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

type UserProfile = {
  name: string;
  email: string;
  phone: string;
  jobTitle: string;
  department: string;
  bio: string;
};

const SESSION_KEY = "taskflow-session";
const PROFILE_KEY = "taskflow-user-profile";

const defaultProfile: UserProfile = {
  name: "Aditi Kulkarni",
  email: "",
  phone: "",
  jobTitle: "Project Contributor",
  department: "Medical Electronics",
  bio: "Working on collaborative projects and productivity.",
};

const allNavigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Projects", icon: FolderKanban },
  { name: "My Tasks", icon: CheckSquare },
  { name: "Kanban Board", icon: Columns3 },
  { name: "Calendar", icon: CalendarDays },
  { name: "Team Members", icon: Users },
  { name: "Activity", icon: Activity },
  { name: "My Profile", icon: UserRound },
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
    "My Profile",
  ],
  "Project Manager": [
    "Dashboard",
    "Projects",
    "My Tasks",
    "Kanban Board",
    "Calendar",
    "Team Members",
    "Activity",
    "My Profile",
  ],
  "Team Member": [
    "Dashboard",
    "My Tasks",
    "Kanban Board",
    "Calendar",
    "Activity",
    "My Profile",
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

        <p
          style={{
            fontSize: "12px",
            color: "#9996a8",
            textAlign: "center",
            marginTop: "22px",
          }}
        >
          Demo authentication · Choose a role to explore
        </p>
      </div>
    </div>
  );
}

function ProfilePage({
  profile,
  role,
  onSave,
  onCancel,
}: {
  profile: UserProfile;
  role: Role;
  onSave: (profile: UserProfile) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<UserProfile>({ ...profile });

  const updateField = (field: keyof UserProfile, value: string) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.name.trim()) {
      alert("Full name is required.");
      return;
    }

    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      alert("Please enter a valid email address.");
      return;
    }

    if (form.phone && !/^[0-9+\-\s()]{7,20}$/.test(form.phone)) {
      alert("Please enter a valid phone number.");
      return;
    }

    onSave({
      ...form,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      jobTitle: form.jobTitle.trim(),
      department: form.department.trim(),
      bio: form.bio.trim(),
    });
  };

  const initials = form.name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const fieldStyle: React.CSSProperties = {
    width: "100%",
    padding: "12px 14px",
    border: "1px solid #e5e3ed",
    borderRadius: "9px",
    fontSize: "14px",
    background: "#fff",
    boxSizing: "border-box",
    outlineColor: "#7158e2",
  };

  const labelStyle: React.CSSProperties = {
    display: "block",
    fontSize: "13px",
    fontWeight: 600,
    color: "#48465a",
    marginBottom: "8px",
  };

  return (
    <div
      style={{
        padding: "28px",
        maxWidth: "1050px",
        margin: "0 auto",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
          marginBottom: "25px",
        }}
      >
        <div>
          <div style={{ color: "#88869a", fontSize: "12px", marginBottom: "7px" }}>
            ACCOUNT SETTINGS
          </div>
          <h1 style={{ color: "#28263b", fontSize: "26px", margin: 0 }}>
            My Profile
          </h1>
          <p style={{ color: "#88869a", fontSize: "14px", marginTop: "7px" }}>
            View and update your personal information.
          </p>
        </div>

        <button
          type="button"
          onClick={onCancel}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            border: "1px solid #e5e3ed",
            borderRadius: "9px",
            background: "#fff",
            padding: "10px 15px",
            cursor: "pointer",
            color: "#55536a",
          }}
        >
          <ArrowLeft size={16} />
          Back
        </button>
      </div>

      <div
        style={{
          background: "#fff",
          border: "1px solid #eeedf3",
          borderRadius: "16px",
          padding: "25px",
          marginBottom: "20px",
          display: "flex",
          alignItems: "center",
          gap: "20px",
          flexWrap: "wrap",
        }}
      >
        <div
          style={{
            width: "76px",
            height: "76px",
            borderRadius: "50%",
            background: "#7158e2",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "25px",
            fontWeight: 700,
          }}
        >
          {initials || "U"}
        </div>

        <div style={{ flex: 1 }}>
          <h2 style={{ margin: "0 0 5px", color: "#28263b", fontSize: "21px" }}>
            {form.name || "Your Name"}
          </h2>
          <p style={{ margin: "0 0 7px", color: "#88869a", fontSize: "14px" }}>
            {form.jobTitle || "Job Title"}
          </p>
          <span
            style={{
              display: "inline-block",
              background: "#eeeaff",
              color: "#7158e2",
              padding: "5px 11px",
              borderRadius: "20px",
              fontSize: "12px",
              fontWeight: 600,
            }}
          >
            {role}
          </span>
        </div>

        <div style={{ color: "#88869a", fontSize: "12px" }}>
          <UserRound size={16} style={{ verticalAlign: "middle", marginRight: "5px" }} />
          Account profile
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        style={{
          background: "#fff",
          border: "1px solid #eeedf3",
          borderRadius: "16px",
          padding: "25px",
        }}
      >
        <h3 style={{ margin: "0 0 22px", color: "#28263b" }}>
          Personal Information
        </h3>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
            gap: "20px",
          }}
        >
          <div>
            <label style={labelStyle}>
              <User size={14} style={{ verticalAlign: "middle", marginRight: "6px" }} />
              Full Name *
            </label>
            <input
              style={fieldStyle}
              value={form.name}
              onChange={(event) => updateField("name", event.target.value)}
              placeholder="Enter full name"
              required
              maxLength={80}
            />
          </div>

          <div>
            <label style={labelStyle}>
              <Mail size={14} style={{ verticalAlign: "middle", marginRight: "6px" }} />
              Email Address
            </label>
            <input
              style={fieldStyle}
              type="email"
              value={form.email}
              onChange={(event) => updateField("email", event.target.value)}
              placeholder="Enter email address"
            />
          </div>

          <div>
            <label style={labelStyle}>
              <Phone size={14} style={{ verticalAlign: "middle", marginRight: "6px" }} />
              Phone Number
            </label>
            <input
              style={fieldStyle}
              type="tel"
              value={form.phone}
              onChange={(event) => updateField("phone", event.target.value)}
              placeholder="Enter phone number"
            />
          </div>

          <div>
            <label style={labelStyle}>
              <Briefcase size={14} style={{ verticalAlign: "middle", marginRight: "6px" }} />
              Job Title
            </label>
            <input
              style={fieldStyle}
              value={form.jobTitle}
              onChange={(event) => updateField("jobTitle", event.target.value)}
              placeholder="Enter job title"
              maxLength={80}
            />
          </div>

          <div>
            <label style={labelStyle}>
              <Building2 size={14} style={{ verticalAlign: "middle", marginRight: "6px" }} />
              Department
            </label>
            <input
              style={fieldStyle}
              value={form.department}
              onChange={(event) => updateField("department", event.target.value)}
              placeholder="Enter department"
              maxLength={80}
            />
          </div>

          <div>
            <label style={labelStyle}>Account Role</label>
            <input
              style={{
                ...fieldStyle,
                background: "#f6f5fa",
                color: "#77758a",
              }}
              value={role}
              readOnly
            />
          </div>
        </div>

        <div style={{ marginTop: "22px" }}>
          <label style={labelStyle}>About Me</label>
          <textarea
            style={{
              ...fieldStyle,
              minHeight: "110px",
              resize: "vertical",
              fontFamily: "inherit",
            }}
            value={form.bio}
            onChange={(event) => updateField("bio", event.target.value)}
            placeholder="Write a short introduction about yourself..."
            maxLength={500}
          />
          <p
            style={{
              textAlign: "right",
              color: "#9996a8",
              fontSize: "11px",
              marginTop: "5px",
            }}
          >
            {form.bio.length}/500 characters
          </p>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "12px",
            flexWrap: "wrap",
            marginTop: "20px",
            borderTop: "1px solid #eeedf3",
            paddingTop: "20px",
          }}
        >
          <button
            type="button"
            onClick={() => setForm({ ...profile })}
            style={{
              padding: "11px 18px",
              border: "1px solid #e5e3ed",
              borderRadius: "9px",
              background: "#fff",
              color: "#55536a",
              cursor: "pointer",
            }}
          >
            Reset
          </button>

          <button
            type="button"
            onClick={onCancel}
            style={{
              padding: "11px 18px",
              border: "1px solid #e5e3ed",
              borderRadius: "9px",
              background: "#fff",
              color: "#55536a",
              cursor: "pointer",
            }}
          >
            Cancel
          </button>

          <button
            type="submit"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "11px 20px",
              border: "none",
              borderRadius: "9px",
              background: "#7158e2",
              color: "#fff",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <Save size={16} />
            Save Changes
          </button>
        </div>
      </form>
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

  const [profile, setProfile] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem(PROFILE_KEY);
      return saved
        ? { ...defaultProfile, ...(JSON.parse(saved) as Partial<UserProfile>) }
        : defaultProfile;
    } catch {
      return defaultProfile;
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
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  }, [profile]);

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
    const savedProfile = {
      ...profile,
      name: newSession.name,
    };

    setProfile(savedProfile);
    setSession(newSession);
    setActivePage("Dashboard");
  };

  const handleLogout = () => {
    setSession(null);
    setActivePage("Dashboard");
    setMobileMenu(false);
  };

  const handleProfileSave = (updatedProfile: UserProfile) => {
    setProfile(updatedProfile);

    if (session) {
      setSession({
        ...session,
        name: updatedProfile.name,
      });
    }

    alert("Your profile has been updated successfully.");
    setActivePage("Dashboard");
  };

  const openPage = (page: string) => {
    if (allowedPages.includes(page)) {
      setActivePage(page);
      setMobileMenu(false);
    }
  };

  const initials = profile.name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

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
                className={`nav-item ${
                  activePage === item.name ? "active" : ""
                }`}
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

          <button
            type="button"
            onClick={() => openPage("My Profile")}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "12px",
              marginBottom: "10px",
              border: "1px solid #e9e7f1",
              borderRadius: "10px",
              background: activePage === "My Profile" ? "#f0edff" : "#fff",
              cursor: "pointer",
              textAlign: "left",
            }}
          >
            <div
              className="avatar avatar-purple"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              {initials || "U"}
            </div>

            <div className="profile-info" style={{ flex: 1, minWidth: 0 }}>
              <strong>{profile.name}</strong>
              <span>{session.role}</span>
            </div>

            <Pencil size={15} color="#77758a" />
          </button>

          <button
            type="button"
            onClick={handleLogout}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "9px",
              width: "100%",
              padding: "10px",
              border: "1px solid #e9e7f1",
              borderRadius: "9px",
              background: "#fff",
              color: "#77758a",
              cursor: "pointer",
            }}
          >
            <LogOut size={17} />
            Log Out
          </button>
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

            <button
              type="button"
              title="Open My Profile"
              onClick={() => openPage("My Profile")}
              style={{
                border: "none",
                background: "transparent",
                cursor: "pointer",
                padding: 0,
              }}
            >
              <div className="avatar avatar-purple top-avatar">
                {initials || "U"}
              </div>
            </button>
          </div>
        </header>

        {activePage === "Dashboard" ? (
          <Dashboard
            userName={profile.name}
            onNavigate={openPage}
          />
        ) : activePage === "My Profile" ? (
          <ProfilePage
            profile={profile}
            role={session.role}
            onSave={handleProfileSave}
            onCancel={() => openPage("Dashboard")}
          />
        ) : activePage === "Projects" &&
          allowedPages.includes("Projects") ? (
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
