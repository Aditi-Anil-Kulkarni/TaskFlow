
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type TaskStatus =
  | "Todo"
  | "In Progress"
  | "Review"
  | "Completed";

export type TaskPriority = "Low" | "Medium" | "High" | "Urgent";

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
  comments: {
    id: string;
    author: string;
    message: string;
    date: string;
  }[];
  createdAt: string;
}

interface TaskStore {
  tasks: Task[];
  addTask: (task: Omit<Task, "id" | "createdAt">) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  updateTaskStatus: (id: string, status: TaskStatus) => void;
}

const initialTasks: Task[] = [
  {
    id: "task-1",
    title: "Design login page UI",
    description: "Create the login screen and responsive layout.",
    project: "Website Redesign",
    assignee: "Aditi Kulkarni",
    priority: "High",
    status: "In Progress",
    dueDate: "2026-12-12",
    dependencies: [],
    comments: [],
    createdAt: "2026-12-01",
  },
  {
    id: "task-2",
    title: "Develop authentication API",
    description: "Implement login and registration API integration.",
    project: "Website Redesign",
    assignee: "Sumedha Tatti",
    priority: "Urgent",
    status: "Todo",
    dueDate: "2026-12-14",
    dependencies: ["task-1"],
    comments: [],
    createdAt: "2026-12-02",
  },
  {
    id: "task-3",
    title: "Create dashboard wireframes",
    description: "Prepare dashboard layouts and user flow.",
    project: "Mobile Application",
    assignee: "Smruthi Arun",
    priority: "Medium",
    status: "Review",
    dueDate: "2026-12-11",
    dependencies: [],
    comments: [],
    createdAt: "2026-12-03",
  },
  {
    id: "task-4",
    title: "Prepare marketing content",
    description: "Draft content for the upcoming campaign.",
    project: "Marketing Campaign",
    assignee: "Rahul Sharma",
    priority: "Low",
    status: "Completed",
    dueDate: "2026-12-08",
    dependencies: [],
    comments: [],
    createdAt: "2026-12-01",
  },
  {
    id: "task-5",
    title: "Test responsive layouts",
    description: "Check the application on desktop, tablet and mobile.",
    project: "Website Redesign",
    assignee: "Aditi Kulkarni",
    priority: "High",
    status: "Todo",
    dueDate: "2026-12-16",
    dependencies: ["task-1"],
    comments: [],
    createdAt: "2026-12-04",
  },
];

export const useTaskStore = create<TaskStore>()(
  persist(
    (set) => ({
      tasks: initialTasks,

      addTask: (task) =>
        set((state) => ({
          tasks: [
            ...state.tasks,
            {
              ...task,
              id: crypto.randomUUID(),
              createdAt: new Date().toISOString().split("T")[0],
            },
          ],
        })),

      updateTask: (id, updates) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, ...updates } : task
          ),
        })),

      deleteTask: (id) =>
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== id),
        })),

      updateTaskStatus: (id, status) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, status } : task
          ),
        })),
    }),
    { name: "taskflow-tasks" }
  )
);
