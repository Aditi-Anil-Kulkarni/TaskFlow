
import { useState } from "react";

import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Columns3,
  CalendarDays,
  Users,
  Activity,
  Bell,
  Search,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  MoreHorizontal,
  CircleCheck,
  CircleAlert,
  Menu,
  X,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import Projects from "./pages/Projects";
import Tasks from "./pages/Tasks";
import Kanban from "./pages/Kanban";
import Calendar from "./pages/Calendar";
import TeamMembers from "./pages/TeamMembers";
import "./App.css";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Projects", icon: FolderKanban },
  { name: "My Tasks", icon: CheckSquare },
  { name: "Kanban Board", icon: Columns3 },
  { name: "Calendar", icon: CalendarDays },
  { name: "Team Members", icon: Users },
  { name: "Activity", icon: Activity },
];

const weeklyData = [
  { day: "Mon", completed: 12, created: 8 },
  { day: "Tue", completed: 19, created: 12 },
  { day: "Wed", completed: 15, created: 10 },
  { day: "Thu", completed: 25, created: 15 },
  { day: "Fri", completed: 21, created: 13 },
  { day: "Sat", completed: 30, created: 18 },
  { day: "Sun", completed: 27, created: 14 },
];

const projectData = [
  { name: "Completed", value: 35, color: "#7158e2" },
  { name: "In Progress", value: 40, color: "#38bdf8" },
  { name: "Pending", value: 25, color: "#fbbf24" },
];

const projects = [
  {
    name: "Website Redesign",
    category: "Design",
    progress: 78,
    color: "#7158e2",
    status: "On Track",
  },
  {
    name: "Mobile Application",
    category: "Development",
    progress: 52,
    color: "#0ea5e9",
    status: "In Progress",
  },
  {
    name: "Marketing Campaign",
    category: "Marketing",
    progress: 90,
    color: "#10b981",
    status: "On Track",
  },
  {
    name: "Healthcare Platform",
    category: "Development",
    progress: 35,
    color: "#f59e0b",
    status: "At Risk",
  },
];

const activities = [
  {
    name: "Sarah Johnson",
    action: "completed",
    task: "Homepage UI Design",
    time: "10 minutes ago",
    color: "#e9ddff",
  },
  {
    name: "Michael Chen",
    action: "created",
    task: "API Integration",
    time: "35 minutes ago",
    color: "#dbeafe",
  },
  {
    name: "Emily Davis",
    action: "updated",
    task: "Mobile App Design",
    time: "1 hour ago",
    color: "#fce7f3",
  },
  {
    name: "Alex Morgan",
    action: "commented on",
    task: "Project Requirements",
    time: "2 hours ago",
    color: "#d1fae5",
  },
];

function StatCard({
  title,
  value,
  change,
  positive,
  icon: Icon,
  iconColor,
  iconBg,
}: {
  title: string;
  value: string;
  change: string;
  positive: boolean;
  icon: typeof FolderKanban;
  iconColor: string;
  iconBg: string;
}) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{title}</span>

        <div
          className="stat-icon"
          style={{ color: iconColor, background: iconBg }}
        >
          <Icon size={20} />
        </div>
      </div>

      <h2>{value}</h2>

      <div className="stat-change">
        {positive ? (
          <ArrowUpRight size={15} className="positive" />
        ) : (
          <ArrowDownRight size={15} className="negative" />
        )}

        <span className={positive ? "positive" : "negative"}>
          {change}
        </span>

        <span className="muted"> vs last month</span>
      </div>
    </div>
  );
}

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [search, setSearch] = useState("");

  return (
    <div className="app-shell">

      {/* SIDEBAR */}

      <aside
        className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}
      >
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
          WORKSPACE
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
                onClick={() => {
                  setActivePage(item.name);
                  setMobileMenu(false);
                }}
              >
                <Icon size={19} />

                <span>{item.name}</span>

                {item.name === "My Tasks" && (
                  <span className="nav-count">8</span>
                )}

              </button>
            );
          })}

        </nav>

        <div className="sidebar-bottom">

          <div className="upgrade-card">

            <div className="upgrade-icon">✦</div>

            <h4>Boost your productivity</h4>

            <p>
              Keep your team organized and accomplish
              more together.
            </p>

            <button onClick={() => setActivePage("Projects")}>
              Explore workspace
            </button>

          </div>

          <div className="profile">

            <div className="avatar avatar-purple">
              AK
            </div>

            <div className="profile-info">
              <strong>Aditi Kulkarni</strong>
              <span>Administrator</span>
            </div>

            <MoreHorizontal size={20} />

          </div>

        </div>

      </aside>

      {mobileMenu && (
        <div
          className="mobile-overlay"
          onClick={() => setMobileMenu(false)}
        />
      )}

      {/* MAIN CONTENT */}

      <main className="main-area">

        {/* HEADER */}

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

            <div className="search-box">

              <Search size={17} />

              <input
                placeholder="Search anything..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <kbd>⌘ K</kbd>

            </div>

            <button
              className="notification-button"
              aria-label="Notifications"
            >
              <Bell size={19} />
              <span className="notification-dot" />
            </button>

            <div className="avatar avatar-purple top-avatar">
              AK
            </div>

          </div>

        </header>

        {/* PAGE ROUTING */}

        {activePage === "Dashboard" ? (

          /* DASHBOARD PAGE */

          <div className="dashboard-content">

            <section className="welcome-section">

              <div>

                <div className="welcome-date">
                  WEDNESDAY, DECEMBER 09, 2026
                </div>

                <h1>
                  Good evening, Aditi <span>✦</span>
                </h1>

                <p>
                  Here's what's happening with your
                  projects today.
                </p>

              </div>

              <button
                className="primary-button"
                onClick={() => setActivePage("Projects")}
              >
                <Plus size={18} />
                New Project
              </button>

            </section>

            {/* STATISTICS */}

            <section className="stats-grid">

              <StatCard
                title="Total Projects"
                value="24"
                change="+12.5%"
                positive={true}
                icon={FolderKanban}
                iconColor="#7158e2"
                iconBg="#eeeaff"
              />

              <StatCard
                title="Total Tasks"
                value="186"
                change="+8.2%"
                positive={true}
                icon={CheckSquare}
                iconColor="#0ea5e9"
                iconBg="#e0f2fe"
              />

              <StatCard
                title="Completed Tasks"
                value="124"
                change="+18.4%"
                positive={true}
                icon={CircleCheck}
                iconColor="#10b981"
                iconBg="#d1fae5"
              />

              <StatCard
                title="Overdue Tasks"
                value="12"
                change="-4.2%"
                positive={true}
                icon={CircleAlert}
                iconColor="#f59e0b"
                iconBg="#fef3c7"
              />

            </section>

            {/* CHARTS */}

            <section className="charts-grid">

              <div className="panel performance-panel">

                <div className="panel-heading">

                  <div>
                    <h3>Task Performance</h3>
                    <p>
                      Track your team's productivity over time
                    </p>
                  </div>

                  <select
                    defaultValue="This Week"
                    className="period-select"
                  >
                    <option>This Week</option>
                    <option>This Month</option>
                  </select>

                </div>

                <div className="chart-legend">

                  <span>
                    <i className="legend-dot purple-dot" />
                    Completed Tasks
                  </span>

                  <span>
                    <i className="legend-dot blue-dot" />
                    New Tasks
                  </span>

                </div>

                <div className="area-chart">

                  <ResponsiveContainer width="100%" height="100%">

                    <AreaChart data={weeklyData}>

                      <defs>

                        <linearGradient
                          id="purpleGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#7158e2"
                            stopOpacity={0.2}
                          />

                          <stop
                            offset="95%"
                            stopColor="#7158e2"
                            stopOpacity={0}
                          />
                        </linearGradient>

                        <linearGradient
                          id="blueGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#38bdf8"
                            stopOpacity={0.15}
                          />

                          <stop
                            offset="95%"
                            stopColor="#38bdf8"
                            stopOpacity={0}
                          />
                        </linearGradient>

                      </defs>

                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#edf0f5"
                      />

                      <XAxis
                        dataKey="day"
                        axisLine={false}
                        tickLine={false}
                        tick={{
                          fill: "#9299a8",
                          fontSize: 12,
                        }}
                      />

                      <Tooltip />

                      <Area
                        type="monotone"
                        dataKey="completed"
                        stroke="#7158e2"
                        strokeWidth={2.5}
                        fill="url(#purpleGradient)"
                      />

                      <Area
                        type="monotone"
                        dataKey="created"
                        stroke="#38bdf8"
                        strokeWidth={2.5}
                        fill="url(#blueGradient)"
                      />

                    </AreaChart>

                  </ResponsiveContainer>

                </div>

              </div>

              <div className="panel distribution-panel">

                <div className="panel-heading">

                  <div>
                    <h3>Task Distribution</h3>
                    <p>Current task status overview</p>
                  </div>

                  <MoreHorizontal size={21} />

                </div>

                <div className="donut-wrapper">

                  <ResponsiveContainer width="100%" height="100%">

                    <PieChart>

                      <Pie
                        data={projectData}
                        dataKey="value"
                        innerRadius={65}
                        outerRadius={88}
                        paddingAngle={5}
                        stroke="none"
                      >

                        {projectData.map((entry) => (
                          <Cell
                            key={entry.name}
                            fill={entry.color}
                          />
                        ))}

                      </Pie>

                    </PieChart>

                  </ResponsiveContainer>

                  <div className="donut-center">
                    <strong>186</strong>
                    <span>Total Tasks</span>
                  </div>

                </div>

                <div className="distribution-legend">

                  {projectData.map((item) => (
                    <div key={item.name}>

                      <span>
                        <i style={{ background: item.color }} />
                        {item.name}
                      </span>

                      <strong>{item.value}%</strong>

                    </div>
                  ))}

                </div>

              </div>

            </section>

            {/* PROJECTS AND ACTIVITIES */}

            <section className="bottom-grid">

              <div className="panel projects-panel">

                <div className="panel-heading">

                  <div>
                    <h3>Recent Projects</h3>
                    <p>
                      Overview of your ongoing projects
                    </p>
                  </div>

                  <button
                    className="text-button"
                    onClick={() => setActivePage("Projects")}
                  >
                    View all →
                  </button>

                </div>

                <div className="project-list">

                  {projects.map((project) => (

                    <div
                      className="project-row"
                      key={project.name}
                    >

                      <div className="project-details">

                        <div
                          className="project-color"
                          style={{ background: project.color }}
                        />

                        <div>
                          <strong>{project.name}</strong>
                          <span>{project.category}</span>
                        </div>

                      </div>

                      <div className="progress-area">

                        <div className="progress-label">
                          <span>{project.progress}%</span>
                        </div>

                        <div className="progress-track">

                          <div
                            className="progress-fill"
                            style={{
                              width: `${project.progress}%`,
                              background: project.color,
                            }}
                          />

                        </div>

                      </div>

                      <span
                        className={`status-pill ${
                          project.status === "At Risk"
                            ? "risk"
                            : "on-track"
                        }`}
                      >
                        {project.status}
                      </span>

                    </div>

                  ))}

                </div>

              </div>

              <div className="panel activity-panel">

                <div className="panel-heading">

                  <div>
                    <h3>Recent Activity</h3>
                    <p>Latest team updates</p>
                  </div>

                  <button
                    className="text-button"
                    onClick={() => setActivePage("Activity")}
                  >
                    View all →
                  </button>

                </div>

                <div className="activity-list">

                  {activities.map((activity, index) => (

                    <div
                      className="activity-row"
                      key={index}
                    >

                      <div
                        className="avatar activity-avatar"
                        style={{ background: activity.color }}
                      >
                        {activity.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </div>

                      <div className="activity-details">

                        <p>
                          <strong>{activity.name}</strong>{" "}
                          {activity.action}{" "}
                          <b>{activity.task}</b>
                        </p>

                        <span>
                          <Clock size={12} />
                          {activity.time}
                        </span>

                      </div>

                    </div>

                  ))}

                </div>

              </div>

            </section>

            <footer className="footer">
              <span>
                © 2026 TaskFlow. All rights reserved.
              </span>

              <span>
                Made for productive teams ✦
              </span>
            </footer>

          </div>

        ) : activePage === "Projects" ? (

          /* FUNCTIONAL PROJECTS PAGE */

          <Projects />

        ) : activePage === "My Tasks" ? (

          /* FUNCTIONAL TASK MANAGEMENT PAGE */

          <Tasks />

        ) : activePage === "Kanban Board" ? (

          /* FUNCTIONAL KANBAN BOARD */

          <Kanban />

        ) : activePage === "Calendar" ? (

          /* FUNCTIONAL CALENDAR PAGE */

          <Calendar />

        ) : activePage === "Team Members" ? (

          /* FUNCTIONAL TEAM MEMBERS PAGE */

          <TeamMembers />

        ) : (

          /* OTHER MODULES - TO BE DEVELOPED */

          <div className="placeholder-page">

            <div className="placeholder-icon">
              <LayoutDashboard size={30} />
            </div>

            <h2>{activePage}</h2>

            <p>
              This workspace module is coming next.
              Your navigation is working!
            </p>

            <button
              className="primary-button"
              onClick={() => setActivePage("Dashboard")}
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
