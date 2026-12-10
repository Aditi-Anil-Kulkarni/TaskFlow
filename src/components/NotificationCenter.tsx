
import { useMemo, useState } from "react";
import {
  Bell,
  Check,
  CheckCheck,
  Clock,
  Activity,
  PlusCircle,
  Pencil,
  ArrowRightLeft,
  Trash2,
  MessageCircle,
  Users,
  Circle,
  X,
} from "lucide-react";

import {
  useTaskStore,
  type ActivityAction,
} from "../store/taskStore";

import "./NotificationCenter.css";

const actionIcons: Record<ActivityAction, typeof Bell> = {
  created: PlusCircle,
  updated: Pencil,
  status_changed: ArrowRightLeft,
  deleted: Trash2,
  comment_added: MessageCircle,
  undo: ArrowRightLeft,
  redo: ArrowRightLeft,
};

function getRelativeTime(timestamp: string) {
  const difference = Date.now() - new Date(timestamp).getTime();

  if (!Number.isFinite(difference)) return "Recently";

  const minutes = Math.floor(difference / 60000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `${hours} hr ago`;

  const days = Math.floor(hours / 24);

  return `${days} day${days > 1 ? "s" : ""} ago`;
}

export default function NotificationCenter() {
  const activityLogs = useTaskStore((state) => state.activityLogs);

  const [isOpen, setIsOpen] = useState(false);
  const [readIds, setReadIds] = useState<string[]>([]);

  const notifications = useMemo(
    () => activityLogs.slice(0, 30),
    [activityLogs]
  );

  const unreadCount = notifications.filter(
    (item) => !readIds.includes(item.id)
  ).length;

  const markAllAsRead = () => {
    setReadIds(notifications.map((item) => item.id));
  };

  const markAsRead = (id: string) => {
    setReadIds((previous) =>
      previous.includes(id) ? previous : [...previous, id]
    );
  };

  const clearReadNotifications = () => {
    setReadIds((previous) =>
      previous.filter((id) => !notifications.some((item) => item.id === id))
    );
  };

  return (
    <div className="notification-center">
      <button
        className="notification-button"
        aria-label="Open notifications"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((previous) => !previous)}
      >
        <Bell size={19} />

        {unreadCount > 0 && (
          <span className="notification-dot">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <button
            className="notification-backdrop"
            aria-label="Close notifications"
            onClick={() => setIsOpen(false)}
          />

          <section className="notification-panel">
            <div className="notification-panel-header">
              <div>
                <h3>Notifications</h3>
                <p>
                  {unreadCount} unread update
                  {unreadCount === 1 ? "" : "s"}
                </p>
              </div>

              <button
                className="notification-close"
                onClick={() => setIsOpen(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="notification-actions">
              <button onClick={markAllAsRead}>
                <CheckCheck size={15} />
                Mark all as read
              </button>

              <button onClick={clearReadNotifications}>
                Clear read
              </button>
            </div>

            <div className="notification-items">
              {notifications.length === 0 ? (
                <div className="notification-empty">
                  <Bell size={28} />
                  <strong>You're all caught up!</strong>
                  <span>
                    Task updates will appear here when activities happen.
                  </span>
                </div>
              ) : (
                notifications.map((item) => {
                  const Icon = actionIcons[item.action] ?? Activity;
                  const isRead = readIds.includes(item.id);

                  return (
                    <button
                      className={`notification-item ${
                        isRead ? "read" : "unread"
                      }`}
                      key={item.id}
                      onClick={() => markAsRead(item.id)}
                    >
                      <span className={`notification-item-icon ${item.action}`}>
                        <Icon size={17} />
                      </span>

                      <span className="notification-item-content">
                        <strong>{item.taskTitle}</strong>
                        <span>{item.details}</span>

                        <small>
                          <Clock size={11} />
                          {getRelativeTime(item.timestamp)}
                          {" · "}
                          {item.actor}
                        </small>
                      </span>

                      {!isRead && (
                        <span className="notification-unread-dot" />
                      )}
                    </button>
                  );
                })
              )}
            </div>

            <div className="notification-panel-footer">
              <Activity size={14} />
              Updates from your TaskFlow workspace
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export function TeamPresence() {
  const members = [
    { name: "Aditi Kulkarni", initials: "AK", color: "#7158e2" },
    { name: "Sumedha Tatti", initials: "ST", color: "#0ea5e9" },
    { name: "Smruthi Arun", initials: "SA", color: "#10b981" },
  ];

  return (
    <div className="team-presence">
      <div className="presence-avatars">
        {members.map((member) => (
          <div
            key={member.initials}
            className="presence-avatar"
            title={`${member.name} · Simulated online`}
            style={{ background: member.color }}
          >
            {member.initials}
            <span />
          </div>
        ))}
      </div>

      <div className="presence-label">
        <Users size={13} />
        <strong>3 online</strong>
      </div>

      <span className="presence-simulation">
        <Circle size={7} fill="currentColor" />
        Demo presence
      </span>
    </div>
  );
}
