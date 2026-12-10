
import {
  FolderKanban,
  CheckSquare,
  CircleCheck,
  CircleAlert,
  Clock,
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

import { useTaskStore } from "../store/taskStore";
import { useProjectStore } from "../store/projectStore";

import "../App.css";

const COLORS = ["#7158e2", "#38bdf8", "#fbbf24", "#10b981"];

export default function Dashboard({
  userName,
  onNavigate,
}: {
  userName: string;
  onNavigate: (page: string) => void;
}) {
  const tasks = useTaskStore((state) => state.tasks);
  const projects = useProjectStore((state) => state.projects);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(
    (task) => task.status === "Completed"
  ).length;
  const inProgressTasks = tasks.filter(
    (task) => task.status === "In Progress"
  ).length;
  const reviewTasks = tasks.filter(
    (task) => task.status === "Review"
  ).length;
  const todoTasks = tasks.filter(
    (task) => task.status === "Todo"
  ).length;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const overdueTasks = tasks.filter((task) => {
    if (task.status === "Completed" || !task.dueDate) return false;

    const dueDate = new Date(task.dueDate);
    dueDate.setHours(0, 0, 0, 0);

    return dueDate < today;
  }).length;

  const completionRate =
    totalTasks > 0
      ? Math.round((completedTasks / totalTasks) * 100)
      : 0;

  const distributionData = [
    { name: "Completed", value: completedTasks },
    { name: "In Progress", value: inProgressTasks },
    { name: "Review", value: reviewTasks },
    { name: "To Do", value: todoTasks },
  ];

  const weeklyData = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));

    const dayTasks = tasks.filter((task) => {
      if (!task.createdAt) return false;

      const created = new Date(task.createdAt);

      return (
        created.getDate() === date.getDate() &&
        created.getMonth() === date.getMonth() &&
        created.getFullYear() === date.getFullYear()
      );
    });

    const completed = tasks.filter((task) => {
      if (task.status !== "Completed" || !task.createdAt) return false;

      const created = new Date(task.createdAt);

      return (
        created.getDate() === date.getDate() &&
        created.getMonth() === date.getMonth() &&
        created.getFullYear() === date.getFullYear()
      );
    }).length;

    return {
      day: date.toLocaleDateString("en-US", { weekday: "short" }),
      created: dayTasks.length,
      completed,
    };
  });

  const recentProjects = [...projects].slice(0, 5);

  const recentTasks = [...tasks]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0).getTime() -
        new Date(a.createdAt || 0).getTime()
    )
    .slice(0, 5);

  const stats = [
    {
      title: "Total Projects",
      value: projects.length,
      icon: FolderKanban,
      color: "#7158e2",
      bg: "#eeeaff",
    },
    {
      title: "Total Tasks",
      value: totalTasks,
      icon: CheckSquare,
      color: "#0ea5e9",
      bg: "#e0f2fe",
    },
    {
      title: "Completed Tasks",
      value: completedTasks,
      icon: CircleCheck,
      color: "#10b981",
      bg: "#d1fae5",
    },
    {
      title: "Overdue Tasks",
      value: overdueTasks,
      icon: CircleAlert,
      color: "#f59e0b",
      bg: "#fef3c7",
    },
  ];

  return (
    <div className="dashboard-content">
      <section className="welcome-section">
        <div>
          <div className="welcome-date">
            LIVE WORKSPACE OVERVIEW
          </div>
          <h1>
            Welcome, {userName.split(" ")[0]} <span>✦</span>
          </h1>
          <p>
            Your dashboard is connected to your saved TaskFlow data.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => onNavigate("Projects")}
        >
          + New Project
        </button>
      </section>

      <section className="stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="stat-card" key={stat.title}>
              <div className="stat-top">
                <span>{stat.title}</span>
                <div
                  className="stat-icon"
                  style={{
                    color: stat.color,
                    background: stat.bg,
                  }}
                >
                  <Icon size={20} />
                </div>
              </div>
              <h2>{stat.value}</h2>
              <div className="stat-change">
                <span className="muted">Live project data</span>
              </div>
            </div>
          );
        })}
      </section>

      <section className="charts-grid">
        <div className="panel performance-panel">
          <div className="panel-heading">
            <div>
              <h3>Task Performance</h3>
              <p>Tasks created and completed over the last 7 days</p>
            </div>
          </div>

          <div className="chart-legend">
            <span>
              <i className="legend-dot purple-dot" />
              Completed Tasks
            </span>
            <span>
              <i className="legend-dot blue-dot" />
              Created Tasks
            </span>
          </div>

          <div className="area-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyData}>
                <defs>
                  <linearGradient
                    id="dashboardPurple"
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
                    id="dashboardBlue"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#38bdf8"
                      stopOpacity={0.2}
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
                />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="completed"
                  stroke="#7158e2"
                  strokeWidth={2.5}
                  fill="url(#dashboardPurple)"
                />
                <Area
                  type="monotone"
                  dataKey="created"
                  stroke="#38bdf8"
                  strokeWidth={2.5}
                  fill="url(#dashboardBlue)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel distribution-panel">
          <div className="panel-heading">
            <div>
              <h3>Task Distribution</h3>
              <p>Current task status breakdown</p>
            </div>
          </div>

          <div className="donut-wrapper">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={distributionData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={65}
                  outerRadius={88}
                  paddingAngle={4}
                  stroke="none"
                >
                  {distributionData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={COLORS[index]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>

            <div className="donut-center">
              <strong>{totalTasks}</strong>
              <span>Total Tasks</span>
            </div>
          </div>

          <div className="distribution-legend">
            {distributionData.map((item, index) => (
              <div key={item.name}>
                <span>
                  <i style={{ background: COLORS[index] }} />
                  {item.name}
                </span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bottom-grid">
        <div className="panel projects-panel">
          <div className="panel-heading">
            <div>
              <h3>Recent Projects</h3>
              <p>Your saved projects</p>
            </div>
            <button
              className="text-button"
              onClick={() => onNavigate("Projects")}
            >
              View all →
            </button>
          </div>

          <div className="project-list">
            {recentProjects.length === 0 ? (
              <p className="muted">No projects created yet.</p>
            ) : (
              recentProjects.map((project) => (
                <div className="project-row" key={project.id}>
                  <div className="project-details">
                    <div
                      className="project-color"
                      style={{ background: "#7158e2" }}
                    />
                    <div>
                      <strong>{project.name}</strong>
                      <span>{project.manager}</span>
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
                          background: "#7158e2",
                        }}
                      />
                    </div>
                  </div>

                  <span className="status-pill on-track">
                    {project.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="panel activity-panel">
          <div className="panel-heading">
            <div>
              <h3>Recently Created Tasks</h3>
              <p>Latest task records</p>
            </div>
            <button
              className="text-button"
              onClick={() => onNavigate("My Tasks")}
            >
              View all →
            </button>
          </div>

          <div className="activity-list">
            {recentTasks.length === 0 ? (
              <p className="muted">No tasks created yet.</p>
            ) : (
              recentTasks.map((task) => (
                <div className="activity-row" key={task.id}>
                  <div className="avatar activity-avatar">
                    <Clock size={16} />
                  </div>
                  <div className="activity-details">
                    <p>
                      <strong>{task.title}</strong>
                    </p>
                    <span>
                      {task.assignee} · {task.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      <div className="panel" style={{ marginTop: "20px", padding: "20px" }}>
        <h3>Overall Completion</h3>
        <p className="muted">
          {completedTasks} of {totalTasks} tasks completed
        </p>
        <div className="progress-track" style={{ marginTop: "12px" }}>
          <div
            className="progress-fill"
            style={{
              width: `${completionRate}%`,
              background: "#10b981",
            }}
          />
        </div>
        <strong style={{ display: "block", marginTop: "8px" }}>
          {completionRate}% complete
        </strong>
      </div>

      <footer className="footer">
        <span>© 2026 TaskFlow. All rights reserved.</span>
        <span>Live workspace analytics ✦</span>
      </footer>
    </div>
  );
}
