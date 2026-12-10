
import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface Project {
  id: string;
  name: string;
  description: string;
  manager: string;
  deadline: string;
  status: "Active" | "On Hold" | "Completed";
  progress: number;
}

interface ProjectStore {
  projects: Project[];
  addProject: (project: Omit<Project, "id">) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  deleteProject: (id: string) => void;
}

const initialProjects: Project[] = [
  {
    id: "1",
    name: "Website Redesign",
    description: "Redesign the company website.",
    manager: "Sarah Johnson",
    deadline: "2026-12-20",
    status: "Active",
    progress: 78,
  },
  {
    id: "2",
    name: "Mobile Application",
    description: "Develop a mobile application.",
    manager: "Michael Chen",
    deadline: "2026-12-25",
    status: "Active",
    progress: 52,
  },
  {
    id: "3",
    name: "Marketing Campaign",
    description: "Plan and execute marketing activities.",
    manager: "Emily Davis",
    deadline: "2026-12-30",
    status: "Completed",
    progress: 100,
  },
];

export const useProjectStore = create<ProjectStore>()(
  persist(
    (set) => ({
      projects: initialProjects,

      addProject: (project) =>
        set((state) => ({
          projects: [
            ...state.projects,
            { ...project, id: crypto.randomUUID() },
          ],
        })),

      updateProject: (id, updates) =>
        set((state) => ({
          projects: state.projects.map((project) =>
            project.id === id ? { ...project, ...updates } : project
          ),
        })),

      deleteProject: (id) =>
        set((state) => ({
          projects: state.projects.filter((project) => project.id !== id),
        })),
    }),
    { name: "taskflow-projects" }
  )
);

