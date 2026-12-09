
import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  FolderKanban,
  CalendarDays,
  Pencil,
  Trash2,
  X,
  Users,
} from "lucide-react";
import { useProjectStore, type Project } from "../store/projectStore";
import "./Projects.css";

const emptyForm = {
  name: "",
  description: "",
  manager: "",
  deadline: "",
  status: "Active" as Project["status"],
  progress: 0,
};

function Projects() {
  const { projects, addProject, updateProject, deleteProject } =
    useProjectStore();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchesSearch =
        project.name.toLowerCase().includes(search.toLowerCase()) ||
        project.manager.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" || project.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [projects, search, filter]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (project: Project) => {
    setEditingId(project.id);
    setForm({
      name: project.name,
      description: project.description,
      manager: project.manager,
      deadline: project.deadline,
      status: project.status,
      progress: project.progress,
    });
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!form.name.trim() || !form.manager.trim() || !form.deadline) {
      return;
    }

    if (editingId) {
      updateProject(editingId, form);
    } else {
      addProject(form);
    }

    setShowModal(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleDelete = (project: Project) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${project.name}"?`
    );

    if (confirmed) {
      deleteProject(project.id);
    }
  };

  return (
    <div className="projects-page">
      <div className="projects-heading">
        <div>
          <h1>Projects</h1>
          <p>Manage your projects, teams and deadlines in one place.</p>
        </div>

        <button className="project-create-btn" onClick={openCreateModal}>
          <Plus size={18} />
          Create Project
        </button>
      </div>

      <div className="project-summary">
        <div className="project-summary-card">
          <FolderKanban size={21} />
          <div>
            <span>Total Projects</span>
            <strong>{projects.length}</strong>
          </div>
        </div>

        <div className="project-summary-card">
          <CalendarDays size={21} />
          <div>
            <span>Active Projects</span>
            <strong>
              {projects.filter((p) => p.status === "Active").length}
            </strong>
          </div>
        </div>

        <div className="project-summary-card">
          <Users size={21} />
          <div>
            <span>Completed Projects</span>
            <strong>
              {projects.filter((p) => p.status === "Completed").length}
            </strong>
          </div>
        </div>
      </div>

      <div className="projects-toolbar">
        <div className="project-search">
          <Search size={18} />
          <input
            placeholder="Search projects or managers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="project-filter"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="Active">Active</option>
          <option value="On Hold">On Hold</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      <div className="projects-grid">
        {filteredProjects.map((project) => (
          <div className="project-card" key={project.id}>
            <div className="project-card-top">
              <div className="project-card-icon">
                <FolderKanban size={21} />
              </div>

              <span
                className={`project-status ${project.status
                  .toLowerCase()
                  .replace(" ", "-")}`}
              >
                {project.status}
              </span>
            </div>

            <h3>{project.name}</h3>
            <p className="project-description">
              {project.description || "No description provided."}
            </p>

            <div className="project-manager">
              <div className="manager-avatar">
                {project.manager.charAt(0).toUpperCase()}
              </div>
              <div>
                <span>Project Manager</span>
                <strong>{project.manager}</strong>
              </div>
            </div>

            <div className="project-progress-heading">
              <span>Project Progress</span>
              <strong>{project.progress}%</strong>
            </div>

            <div className="project-progress-track">
              <div
                className="project-progress-fill"
                style={{ width: `${project.progress}%` }}
              />
            </div>

            <div className="project-deadline">
              <CalendarDays size={15} />
              Deadline: {project.deadline}
            </div>

            <div className="project-card-actions">
              <button onClick={() => openEditModal(project)}>
                <Pencil size={15} /> Edit
              </button>

              <button
                className="delete-project-btn"
                onClick={() => handleDelete(project)}
              >
                <Trash2 size={15} /> Delete
              </button>
            </div>
          </div>
        ))}

        {filteredProjects.length === 0 && (
          <div className="projects-empty">
            <FolderKanban size={35} />
            <h3>No projects found</h3>
            <p>Try another search or create a new project.</p>
            <button onClick={openCreateModal}>
              <Plus size={16} /> Create Project
            </button>
          </div>
        )}
      </div>

      {showModal && (
        <div className="project-modal-overlay">
          <div className="project-modal">
            <div className="project-modal-header">
              <div>
                <h2>{editingId ? "Edit Project" : "Create New Project"}</h2>
                <p>Enter the project information below.</p>
              </div>

              <button
                className="modal-close"
                onClick={() => setShowModal(false)}
                type="button"
                aria-label="Close"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Project Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                placeholder="Enter project name"
              />

              <label>Description</label>
              <textarea
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Describe your project"
                rows={3}
              />

              <label>Project Manager *</label>
              <input
                required
                value={form.manager}
                onChange={(e) =>
                  setForm({ ...form, manager: e.target.value })
                }
                placeholder="Enter manager name"
              />

              <label>Deadline *</label>
              <input
                required
                type="date"
                value={form.deadline}
                onChange={(e) =>
                  setForm({ ...form, deadline: e.target.value })
                }
              />

              <label>Project Status</label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value as Project["status"],
                  })
                }
              >
                <option value="Active">Active</option>
                <option value="On Hold">On Hold</option>
                <option value="Completed">Completed</option>
              </select>

              <label>Completion Percentage: {form.progress}%</label>
              <input
                type="range"
                min="0"
                max="100"
                value={form.progress}
                onChange={(e) =>
                  setForm({
                    ...form,
                    progress: Number(e.target.value),
                  })
                }
              />

              <div className="project-modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="project-create-btn">
                  {editingId ? "Save Changes" : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Projects;
