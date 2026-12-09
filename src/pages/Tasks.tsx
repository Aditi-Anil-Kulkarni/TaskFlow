
import { useMemo, useState, type FormEvent } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  ListTodo,
} from "lucide-react";
import { useTaskStore, type Task, type TaskStatus, type TaskPriority } from "../store/taskStore";
import { useProjectStore } from "../store/projectStore";
import "./Tasks.css";

const statuses: TaskStatus[] = ["Todo", "In Progress", "Review", "Completed"];
const priorities: TaskPriority[] = ["Low", "Medium", "High", "Urgent"];

const emptyForm = {
  title: "",
  description: "",
  project: "",
  assignee: "",
  priority: "Medium" as TaskPriority,
  status: "Todo" as TaskStatus,
  dueDate: "",
};

export default function Tasks() {
  const tasks = useTaskStore((state) => state.tasks);
  const addTask = useTaskStore((state) => state.addTask);
  const updateTask = useTaskStore((state) => state.updateTask);
  const deleteTask = useTaskStore((state) => state.deleteTask);
  const updateTaskStatus = useTaskStore((state) => state.updateTaskStatus);
  const projects = useProjectStore((state) => state.projects);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [projectFilter, setProjectFilter] = useState("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [form, setForm] = useState(emptyForm);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        task.title.toLowerCase().includes(searchText) ||
        task.assignee.toLowerCase().includes(searchText) ||
        task.project.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "All" || task.status === statusFilter;

      const matchesPriority =
        priorityFilter === "All" || task.priority === priorityFilter;

      const matchesProject =
        projectFilter === "All" || task.project === projectFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPriority &&
        matchesProject
      );
    });
  }, [tasks, search, statusFilter, priorityFilter, projectFilter]);

  const openCreateModal = () => {
    setEditingTask(null);
    setForm({
      ...emptyForm,
      project: projects[0]?.name ?? "",
    });
    setIsModalOpen(true);
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setForm({
      title: task.title,
      description: task.description,
      project: task.project,
      assignee: task.assignee,
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate,
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingTask(null);
    setForm(emptyForm);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.title.trim() || !form.project || !form.assignee.trim()) {
      return;
    }

    if (editingTask) {
      updateTask(editingTask.id, {
        ...form,
        title: form.title.trim(),
        assignee: form.assignee.trim(),
      });
    } else {
      addTask({
        ...form,
        title: form.title.trim(),
        assignee: form.assignee.trim(),
        dependencies: [],
        comments: [],
      });
    }

    closeModal();
  };

  const handleDelete = (task: Task) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${task.title}"?`
    );

    if (confirmed) {
      deleteTask(task.id);
    }
  };

  const completedCount = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const inProgressCount = tasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  const todoCount = tasks.filter(
    (task) => task.status === "Todo"
  ).length;

  return (
    <div className="tasks-page">
      <div className="tasks-heading">
        <div>
          <p className="tasks-eyebrow">WORKSPACE / TASKS</p>
          <h1>Task Management</h1>
          <p className="tasks-subtitle">
            Organise, track and manage all your team's tasks.
          </p>
        </div>

        <button className="add-task-btn" onClick={openCreateModal}>
          <Plus size={18} />
          Create Task
        </button>
      </div>

      <div className="task-stats">
        <div className="task-stat-card">
          <div className="task-stat-icon purple">
            <ListTodo size={20} />
          </div>
          <div>
            <p>Total Tasks</p>
            <h2>{tasks.length}</h2>
          </div>
        </div>

        <div className="task-stat-card">
          <div className="task-stat-icon blue">
            <ListTodo size={20} />
          </div>
          <div>
            <p>In Progress</p>
            <h2>{inProgressCount}</h2>
          </div>
        </div>

        <div className="task-stat-card">
          <div className="task-stat-icon orange">
            <CalendarDays size={20} />
          </div>
          <div>
            <p>To Do</p>
            <h2>{todoCount}</h2>
          </div>
        </div>

        <div className="task-stat-card">
          <div className="task-stat-icon green">
            <ListTodo size={20} />
          </div>
          <div>
            <p>Completed</p>
            <h2>{completedCount}</h2>
          </div>
        </div>
      </div>

      <div className="tasks-toolbar">
        <div className="task-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search tasks, assignees or projects..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="All">All Statuses</option>
          {statuses.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>

        <select
          value={priorityFilter}
          onChange={(event) => setPriorityFilter(event.target.value)}
        >
          <option value="All">All Priorities</option>
          {priorities.map((priority) => (
            <option key={priority} value={priority}>{priority}</option>
          ))}
        </select>

        <select
          value={projectFilter}
          onChange={(event) => setProjectFilter(event.target.value)}
        >
          <option value="All">All Projects</option>
          {projects.map((project) => (
            <option key={project.id} value={project.name}>
              {project.name}
            </option>
          ))}
        </select>
      </div>

      <div className="tasks-table-container">
        <div className="tasks-table-heading">
          <div>
            <h2>All Tasks</h2>
            <span>{filteredTasks.length} tasks found</span>
          </div>
        </div>

        <div className="tasks-table-scroll">
          <table className="tasks-table">
            <thead>
              <tr>
                <th>Task</th>
                <th>Project</th>
                <th>Assignee</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Due Date</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredTasks.map((task) => (
                <tr key={task.id}>
                  <td>
                    <div className="task-title-cell">
                      <strong>{task.title}</strong>
                      <span>{task.description || "No description"}</span>
                    </div>
                  </td>

                  <td>{task.project}</td>

                  <td>
                    <div className="task-assignee">
                      <span className="assignee-avatar">
                        {task.assignee.charAt(0).toUpperCase()}
                      </span>
                      {task.assignee}
                    </div>
                  </td>

                  <td>
                    <span className={`priority-badge priority-${task.priority.toLowerCase()}`}>
                      {task.priority}
                    </span>
                  </td>

                  <td>
                    <select
                      className={`status-select status-${task.status.toLowerCase().replace(" ", "-")}`}
                      value={task.status}
                      onChange={(event) =>
                        updateTaskStatus(task.id, event.target.value as TaskStatus)
                      }
                      aria-label={`Change status for ${task.title}`}
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>
                  </td>

                  <td>
                    <span className="task-due-date">
                      {task.dueDate
                        ? new Date(`${task.dueDate}T00:00:00`).toLocaleDateString()
                        : "Not set"}
                    </span>
                  </td>

                  <td>
                    <div className="task-actions">
                      <button
                        className="task-icon-btn edit"
                        onClick={() => openEditModal(task)}
                        title="Edit task"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        className="task-icon-btn delete"
                        onClick={() => handleDelete(task)}
                        title="Delete task"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredTasks.length === 0 && (
                <tr>
                  <td colSpan={7}>
                    <div className="no-tasks">
                      <ListTodo size={32} />
                      <strong>No tasks found</strong>
                      <span>Try changing your filters or create a new task.</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="task-modal-overlay" onClick={closeModal}>
          <div
            className="task-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="task-modal-header">
              <div>
                <h2>{editingTask ? "Edit Task" : "Create New Task"}</h2>
                <p>Enter the details for this task.</p>
              </div>
              <button className="task-close-btn" onClick={closeModal}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>
                Task Title *
                <input
                  required
                  value={form.title}
                  onChange={(event) =>
                    setForm({ ...form, title: event.target.value })
                  }
                  placeholder="e.g. Design homepage"
                />
              </label>

              <label>
                Description
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                  placeholder="Describe the task..."
                />
              </label>

              <div className="task-form-grid">
                <label>
                  Project *
                  <select
                    required
                    value={form.project}
                    onChange={(event) =>
                      setForm({ ...form, project: event.target.value })
                    }
                  >
                    <option value="">Select project</option>
                    {projects.map((project) => (
                      <option key={project.id} value={project.name}>
                        {project.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Assignee *
                  <input
                    required
                    value={form.assignee}
                    onChange={(event) =>
                      setForm({ ...form, assignee: event.target.value })
                    }
                    placeholder="Enter team member"
                  />
                </label>

                <label>
                  Priority
                  <select
                    value={form.priority}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        priority: event.target.value as TaskPriority,
                      })
                    }
                  >
                    {priorities.map((priority) => (
                      <option key={priority} value={priority}>{priority}</option>
                    ))}
                  </select>
                </label>

                <label>
                  Status
                  <select
                    value={form.status}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        status: event.target.value as TaskStatus,
                      })
                    }
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </label>
              </div>

              <label>
                Due Date
                <input
                  type="date"
                  value={form.dueDate}
                  onChange={(event) =>
                    setForm({ ...form, dueDate: event.target.value })
                  }
                />
              </label>

              <div className="task-modal-actions">
                <button type="button" className="cancel-task-btn" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="save-task-btn">
                  {editingTask ? "Save Changes" : "Create Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
