
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type TaskStatus =
  | "Todo"
  | "In Progress"
  | "Review"
  | "Completed";

export type TaskPriority = "Low" | "Medium" | "High" | "Urgent";

export interface TaskComment {
  id: string;
  author: string;
  message: string;
  date: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  project: string;
  assignee: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  dependencies: string[];
  comments: TaskComment[];
  createdAt: string;
}

export type ActivityAction =
  | "created"
  | "updated"
  | "status_changed"
  | "deleted"
  | "comment_added"
  | "undo"
  | "redo";

export interface ActivityLog {
  id: string;
  taskId: string;
  taskTitle: string;
  action: ActivityAction;
  actor: string;
  details: string;
  timestamp: string;
}

interface TaskStore {
  tasks: Task[];
  activityLogs: ActivityLog[];
  past: Task[][];
  future: Task[][];
  canUndo: boolean;
  canRedo: boolean;

  addTask: (task: Omit<Task, "id" | "createdAt" | "comments">) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  updateTaskStatus: (id: string, status: TaskStatus) => void;
  addComment: (taskId: string, author: string, message: string) => void;
  undo: () => void;
  redo: () => void;
  clearActivityLogs: () => void;
}

const CURRENT_USER = "Aditi Kulkarni";
const MAX_HISTORY = 50;

const initialTasks: Task[] = [
  {
    id: "task-1",
    title: "Design login page UI",
    description: "Create the login page interface and responsive layout.",
    project: "Website Redesign",
    assignee: "Aditi Kulkarni",
    priority: "High",
    status: "In Progress",
    dueDate: "2026-12-12",
    dependencies: [],
    comments: [],
    createdAt: "2026-12-01T09:00:00.000Z",
  },
  {
    id: "task-2",
    title: "Develop authentication API",
    description: "Build the authentication endpoints for the application.",
    project: "Website Redesign",
    assignee: "Sumedha Tatti",
    priority: "Urgent",
    status: "Todo",
    dueDate: "2026-12-14",
    dependencies: ["task-1"],
    comments: [],
    createdAt: "2026-12-02T10:00:00.000Z",
  },
  {
    id: "task-3",
    title: "Create dashboard wireframes",
    description: "Prepare wireframes for the mobile application dashboard.",
    project: "Mobile Application",
    assignee: "Smruthi Arun",
    priority: "Medium",
    status: "Review",
    dueDate: "2026-12-11",
    dependencies: [],
    comments: [],
    createdAt: "2026-12-03T11:00:00.000Z",
  },
  {
    id: "task-4",
    title: "Prepare marketing content",
    description: "Create the initial content for the marketing campaign.",
    project: "Marketing Campaign",
    assignee: "Rahul Sharma",
    priority: "Low",
    status: "Completed",
    dueDate: "2026-12-08",
    dependencies: [],
    comments: [],
    createdAt: "2026-12-04T08:30:00.000Z",
  },
  {
    id: "task-5",
    title: "Test responsive layouts",
    description: "Test the website on desktop, tablet, and mobile screens.",
    project: "Website Redesign",
    assignee: "Aditi Kulkarni",
    priority: "High",
    status: "Todo",
    dueDate: "2026-12-16",
    dependencies: ["task-1"],
    comments: [],
    createdAt: "2026-12-05T12:00:00.000Z",
  },
];

function createActivity(
  task: Pick<Task, "id" | "title">,
  action: ActivityAction,
  details: string
): ActivityLog {
  return {
    id: `activity-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    taskId: task.id,
    taskTitle: task.title,
    action,
    actor: CURRENT_USER,
    details,
    timestamp: new Date().toISOString(),
  };
}

function saveHistory(past: Task[][], tasks: Task[]) {
  return [...past, tasks].slice(-MAX_HISTORY);
}

export const useTaskStore = create<TaskStore>()(
  persist(
    (set, get) => ({
      tasks: initialTasks,
      activityLogs: [],
      past: [],
      future: [],
      canUndo: false,
      canRedo: false,

      addTask: (taskData) => {
        const newTask: Task = {
          ...taskData,
          id: `task-${Date.now()}`,
          createdAt: new Date().toISOString(),
          comments: [],
        };

        set((state) => ({
          tasks: [...state.tasks, newTask],
          past: saveHistory(state.past, state.tasks),
          future: [],
          canUndo: true,
          canRedo: false,
          activityLogs: [
            createActivity(
              newTask,
              "created",
              `Created this task and assigned it to ${newTask.assignee || "Unassigned"}.`
            ),
            ...state.activityLogs,
          ],
        }));
      },

      updateTask: (id, updates) => {
        const state = get();
        const task = state.tasks.find((item) => item.id === id);
        if (!task) return;

        const changedFields = Object.keys(updates).filter((key) => {
          const field = key as keyof Task;
          return (
            JSON.stringify(task[field]) !== JSON.stringify(updates[field])
          );
        });

        if (changedFields.length === 0) return;

        const updatedTask = { ...task, ...updates };

        set((current) => ({
          tasks: current.tasks.map((item) =>
            item.id === id ? updatedTask : item
          ),
          past: saveHistory(current.past, current.tasks),
          future: [],
          canUndo: true,
          canRedo: false,
          activityLogs: [
            createActivity(
              updatedTask,
              "updated",
              `Updated: ${changedFields.join(", ")}.`
            ),
            ...current.activityLogs,
          ],
        }));
      },

      deleteTask: (id) => {
        const state = get();
        const task = state.tasks.find((item) => item.id === id);
        if (!task) return;

        set((current) => ({
          tasks: current.tasks.filter((item) => item.id !== id),
          past: saveHistory(current.past, current.tasks),
          future: [],
          canUndo: true,
          canRedo: false,
          activityLogs: [
            createActivity(task, "deleted", "Deleted this task."),
            ...current.activityLogs,
          ],
        }));
      },

      updateTaskStatus: (id, status) => {
        const state = get();
        const task = state.tasks.find((item) => item.id === id);
        if (!task || task.status === status) return;

        set((current) => ({
          tasks: current.tasks.map((item) =>
            item.id === id ? { ...item, status } : item
          ),
          past: saveHistory(current.past, current.tasks),
          future: [],
          canUndo: true,
          canRedo: false,
          activityLogs: [
            createActivity(
              task,
              "status_changed",
              `Changed status from ${task.status} to ${status}.`
            ),
            ...current.activityLogs,
          ],
        }));
      },

      addComment: (taskId, author, message) => {
        const state = get();
        const task = state.tasks.find((item) => item.id === taskId);
        if (!task || !message.trim()) return;

        const comment: TaskComment = {
          id: `comment-${Date.now()}`,
          author,
          message: message.trim(),
          date: new Date().toISOString(),
        };

        const updatedTask = {
          ...task,
          comments: [...task.comments, comment],
        };

        set((current) => ({
          tasks: current.tasks.map((item) =>
            item.id === taskId ? updatedTask : item
          ),
          past: saveHistory(current.past, current.tasks),
          future: [],
          canUndo: true,
          canRedo: false,
          activityLogs: [
            createActivity(
              updatedTask,
              "comment_added",
              `Added a comment: "${message.trim()}"`
            ),
            ...current.activityLogs,
          ],
        }));
      },

      undo: () => {
        const state = get();
        if (state.past.length === 0) return;

        const previousTasks = state.past[state.past.length - 1];

        set((current) => ({
          tasks: previousTasks,
          past: current.past.slice(0, -1),
          future: [current.tasks, ...current.future].slice(0, MAX_HISTORY),
          canUndo: current.past.length > 1,
          canRedo: true,
          activityLogs: [
            createActivity(
              { id: "workspace", title: "Workspace changes" },
              "undo",
              "Undid the most recent task change."
            ),
            ...current.activityLogs,
          ],
        }));
      },

      redo: () => {
        const state = get();
        if (state.future.length === 0) return;

        const nextTasks = state.future[0];

        set((current) => ({
          tasks: nextTasks,
          past: saveHistory(current.past, current.tasks),
          future: current.future.slice(1),
          canUndo: true,
          canRedo: current.future.length > 1,
          activityLogs: [
            createActivity(
              { id: "workspace", title: "Workspace changes" },
              "redo",
              "Restored the most recently undone task change."
            ),
            ...current.activityLogs,
          ],
        }));
      },

      clearActivityLogs: () => set({ activityLogs: [] }),
    }),
    {
      name: "taskflow-tasks",
      version: 3,
      migrate: (persistedState: any) => ({
        ...persistedState,
        tasks: Array.isArray(persistedState?.tasks)
          ? persistedState.tasks.map((task: Task) => ({
              ...task,
              dependencies: task.dependencies ?? [],
              comments: task.comments ?? [],
            }))
          : initialTasks,
        activityLogs: Array.isArray(persistedState?.activityLogs)
          ? persistedState.activityLogs
          : [],
        past: [],
        future: [],
        canUndo: false,
        canRedo: false,
      }),
      merge: (persistedState: any, currentState) => ({
        ...currentState,
        ...persistedState,
        tasks: Array.isArray(persistedState?.tasks)
          ? persistedState.tasks
          : currentState.tasks,
        activityLogs: Array.isArray(persistedState?.activityLogs)
          ? persistedState.activityLogs
          : [],
        past: [],
        future: [],
        canUndo: false,
        canRedo: false,
      }),
    }
  )
);
