
import { useMemo, useState } from "react";
import {
  Activity,
  ArrowRightLeft,
  CheckCircle2,
  Clock3,
  Filter,
  MessageCircle,
  Pencil,
  PlusCircle,
  Search,
  Trash2,
  RotateCcw,
  RotateCw,
} from "lucide-react";
import { useTaskStore, type ActivityAction } from "../store/taskStore";
import "./Activity.css";

const actionLabels: Record<ActivityAction, string> = {
  created: "Task created",
  updated: "Task updated",
  status_changed: "Status changed",
  deleted: "Task deleted",
  comment_added: "Comment added",
  undo: "Changes undone",
  redo: "Changes restored",
};

function ActionIcon({ action }: { action: ActivityAction }) {
  switch (action) {
    case "created":
      return <PlusCircle size={18} />;
    case "updated":
      return <Pencil size={18} />;
    case "status_changed":
      return <ArrowRightLeft size={18} />;
    case "deleted":
      return <Trash2 size={18} />;
    case "comment_added":
      return <MessageCircle size={18} />;
    case "undo":
      return <RotateCcw size={18} />;
    case "redo":
      return <RotateCw size={18} />;
    default:
      return <Activity size={18} />;
  }
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function ActivityPage() {
  const activityLogs = useTaskStore((state) => state.activityLogs);
  const tasks = useTaskStore((state) => state.tasks);

  const [search, setSearch] = useState("");
  const [selectedAction, setSelectedAction] = useState("All");

  const filteredLogs = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return [...activityLogs]
      .filter((log) => {
        const matchesSearch =
          !searchText ||
          log.taskTitle.toLowerCase().includes(searchText) ||
          log.actor.toLowerCase().includes(searchText) ||
          log.details.toLowerCase().includes(searchText);

        const matchesAction =
          selectedAction === "All" || log.action === selectedAction;

        return matchesSearch && matchesAction;
      })
      .sort(
        (a, b) =>
          new Date(b.timestamp).getTime() -
          new Date(a.timestamp).getTime()
      );
  }, [activityLogs, search, selectedAction]);

  const today = new Date().toDateString();

  const todayCount = activityLogs.filter(
    (log) => new Date(log.timestamp).toDateString() === today
  ).length;

  const actionOptions: { label: string; value: string }[] = [
    { label: "All activities", value: "All" },
    { label: "Created", value: "created" },
    { label: "Updated", value: "updated" },
    { label: "Status changes", value: "status_changed" },
    { label: "Deleted", value: "deleted" },
    { label: "Comments", value: "comment_added" },
    { label: "Undo", value: "undo" },
    { label: "Redo", value: "redo" },
  ];

  return (
    <div className="activity-page">
      <div className="activity-heading">
        <div>
          <span className="activity-eyebrow">WORKSPACE OVERVIEW</span>
          <h1>Activity History</h1>
          <p>
            Track changes and actions performed across your tasks.
          </p>
        </div>

        <div className="activity-heading-icon">
          <Activity size={25} />
        </div>
      </div>

      <div className="activity-stats">
        <div className="activity-stat-card">
          <div className="activity-stat-icon purple">
            <Activity size={20} />
          </div>
          <div>
            <span>Total activities</span>
            <strong>{activityLogs.length}</strong>
          </div>
        </div>

        <div className="activity-stat-card">
          <div className="activity-stat-icon blue">
            <Clock3 size={20} />
          </div>
          <div>
            <span>Activities today</span>
            <strong>{todayCount}</strong>
          </div>
        </div>

        <div className="activity-stat-card">
          <div className="activity-stat-icon green">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <span>Current tasks</span>
            <strong>{tasks.length}</strong>
          </div>
        </div>
      </div>

      <div className="activity-toolbar">
        <div className="activity-search">
          <Search size={17} />
          <input
            type="text"
            placeholder="Search activities, tasks or people..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="activity-filter">
          <Filter size={16} />
          <select
            value={selectedAction}
            onChange={(event) => setSelectedAction(event.target.value)}
          >
            {actionOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="activity-list-card">
        <div className="activity-list-header">
          <div>
            <h2>Recent activity</h2>
            <p>A chronological record of workspace changes</p>
          </div>

          <span className="activity-count">
            {filteredLogs.length}{" "}
            {filteredLogs.length === 1 ? "event" : "events"}
          </span>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="activity-empty">
            <div className="activity-empty-icon">
              <Activity size={26} />
            </div>

            <h3>No activity found</h3>

            <p>
              {activityLogs.length === 0
                ? "Create, edit, or update a task to start building your activity history."
                : "Try changing your search or activity filter."}
            </p>
          </div>
        ) : (
          <div className="activity-timeline">
            {filteredLogs.map((log) => (
              <div className="activity-entry" key={log.id}>
                <div className={`activity-entry-icon ${log.action}`}>
                  <ActionIcon action={log.action} />
                </div>

                <div className="activity-entry-content">
                  <div className="activity-entry-top">
                    <div>
                      <strong>{log.actor}</strong>
                      <span className="activity-action-label">
                        {actionLabels[log.action]}
                      </span>
                    </div>

                    <time>{formatDate(log.timestamp)}</time>
                  </div>

                  <h3>{log.taskTitle}</h3>
                  <p>{log.details}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
