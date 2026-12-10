
import { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Clock3,
  X,
  ListTodo,
} from "lucide-react";
import {
  useTaskStore,
  type Task,
  type TaskStatus,
} from "../store/taskStore";
import "./Calendar.css";

const statusColors: Record<TaskStatus, string> = {
  Todo: "calendar-todo",
  "In Progress": "calendar-progress",
  Review: "calendar-review",
  Completed: "calendar-completed",
};

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDate(dateString: string) {
  if (!dateString) return "No due date";
  return new Date(`${dateString}T00:00:00`).toLocaleDateString(
    "en-IN",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );
}

export default function Calendar() {
  const tasks = useTaskStore((state) => state.tasks);

  const [currentMonth, setCurrentMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });

  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const todayKey = dateKey(new Date());

  const calendarDays = useMemo(() => {
    const firstDay = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth(),
      1
    );

    const startDate = new Date(
      firstDay.getFullYear(),
      firstDay.getMonth(),
      1 - firstDay.getDay()
    );

    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + index);

      return {
        date,
        key: dateKey(date),
        isCurrentMonth: date.getMonth() === currentMonth.getMonth(),
        isToday: dateKey(date) === todayKey,
      };
    });
  }, [currentMonth, todayKey]);

  const tasksByDate = useMemo(() => {
    const grouped: Record<string, Task[]> = {};

    tasks.forEach((task) => {
      if (!task.dueDate) return;

      if (!grouped[task.dueDate]) {
        grouped[task.dueDate] = [];
      }

      grouped[task.dueDate].push(task);
    });

    return grouped;
  }, [tasks]);

  const monthTasks = useMemo(() => {
    const monthPrefix = `${currentMonth.getFullYear()}-${String(
      currentMonth.getMonth() + 1
    ).padStart(2, "0")}`;

    return tasks.filter((task) => task.dueDate.startsWith(monthPrefix));
  }, [tasks, currentMonth]);

  const overdueCount = monthTasks.filter(
    (task) =>
      task.dueDate < todayKey &&
      task.status !== "Completed"
  ).length;

  const completedCount = monthTasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const changeMonth = (direction: number) => {
    setCurrentMonth(
      (previous) =>
        new Date(
          previous.getFullYear(),
          previous.getMonth() + direction,
          1
        )
    );
  };

  return (
    <div className="calendar-page">
      <div className="calendar-heading">
        <div>
          <p className="calendar-eyebrow">WORKSPACE / CALENDAR</p>
          <h1>Calendar</h1>
          <p className="calendar-subtitle">
            View your team's tasks and deadlines in one place.
          </p>
        </div>

        <div className="calendar-heading-icon">
          <CalendarDays size={22} />
        </div>
      </div>

      <div className="calendar-stats">
        <div className="calendar-stat-card">
          <div className="calendar-stat-icon purple">
            <ListTodo size={19} />
          </div>
          <div>
            <span>Tasks this month</span>
            <strong>{monthTasks.length}</strong>
          </div>
        </div>

        <div className="calendar-stat-card">
          <div className="calendar-stat-icon green">
            <CalendarDays size={19} />
          </div>
          <div>
            <span>Completed</span>
            <strong>{completedCount}</strong>
          </div>
        </div>

        <div className="calendar-stat-card">
          <div className="calendar-stat-icon orange">
            <Clock3 size={19} />
          </div>
          <div>
            <span>Overdue</span>
            <strong>{overdueCount}</strong>
          </div>
        </div>
      </div>

      <div className="calendar-container">
        <div className="calendar-toolbar">
          <div>
            <h2>
              {currentMonth.toLocaleDateString("en-IN", {
                month: "long",
                year: "numeric",
              })}
            </h2>
            <p>Select a task to view its details.</p>
          </div>

          <div className="calendar-navigation">
            <button
              onClick={() => changeMonth(-1)}
              aria-label="Previous month"
            >
              <ChevronLeft size={19} />
            </button>

            <button
              className="calendar-today-btn"
              onClick={() => {
                const today = new Date();
                setCurrentMonth(
                  new Date(today.getFullYear(), today.getMonth(), 1)
                );
              }}
            >
              Today
            </button>

            <button
              onClick={() => changeMonth(1)}
              aria-label="Next month"
            >
              <ChevronRight size={19} />
            </button>
          </div>
        </div>

        <div className="calendar-grid">
          {weekdays.map((day) => (
            <div className="calendar-weekday" key={day}>
              {day}
            </div>
          ))}

          {calendarDays.map(({ date, key, isCurrentMonth, isToday }) => {
            const dayTasks = tasksByDate[key] || [];

            return (
              <div
                key={key}
                className={`calendar-day ${
                  !isCurrentMonth ? "outside-month" : ""
                } ${isToday ? "is-today" : ""}`}
              >
                <div className="calendar-day-heading">
                  <span className={isToday ? "today-number" : ""}>
                    {date.getDate()}
                  </span>

                  {dayTasks.length > 0 && (
                    <span className="day-task-count">
                      {dayTasks.length}
                    </span>
                  )}
                </div>

                <div className="calendar-day-tasks">
                  {dayTasks.slice(0, 3).map((task) => (
                    <button
                      key={task.id}
                      className={`calendar-task ${statusColors[task.status]}`}
                      onClick={() => setSelectedTask(task)}
                      title={task.title}
                    >
                      <span className="calendar-task-dot" />
                      <span>{task.title}</span>
                    </button>
                  ))}

                  {dayTasks.length > 3 && (
                    <span className="calendar-more">
                      +{dayTasks.length - 3} more
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="calendar-legend">
          <span><i className="legend-todo" /> To Do</span>
          <span><i className="legend-progress" /> In Progress</span>
          <span><i className="legend-review" /> Review</span>
          <span><i className="legend-completed" /> Completed</span>
        </div>
      </div>

      {selectedTask && (
        <div
          className="calendar-modal-overlay"
          onClick={() => setSelectedTask(null)}
        >
          <div
            className="calendar-task-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="calendar-modal-header">
              <div>
                <span className="calendar-modal-eyebrow">
                  TASK DETAILS
                </span>
                <h2>{selectedTask.title}</h2>
              </div>

              <button
                className="calendar-modal-close"
                onClick={() => setSelectedTask(null)}
                aria-label="Close task details"
              >
                <X size={20} />
              </button>
            </div>

            <p className="calendar-modal-description">
              {selectedTask.description || "No description provided."}
            </p>

            <div className="calendar-detail-row">
              <span>Project</span>
              <strong>{selectedTask.project}</strong>
            </div>

            <div className="calendar-detail-row">
              <span>Assignee</span>
              <strong>{selectedTask.assignee}</strong>
            </div>

            <div className="calendar-detail-row">
              <span>Due date</span>
              <strong>{formatDate(selectedTask.dueDate)}</strong>
            </div>

            <div className="calendar-detail-row">
              <span>Priority</span>
              <strong>{selectedTask.priority}</strong>
            </div>

            <div className="calendar-detail-row">
              <span>Status</span>
              <strong>{selectedTask.status}</strong>
            </div>

            <button
              className="calendar-modal-done"
              onClick={() => setSelectedTask(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
