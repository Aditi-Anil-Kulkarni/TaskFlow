
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Plus, Search, Pencil, Trash2, X, CalendarDays, ListTodo,
  ChevronLeft, ChevronRight, ArrowUpDown, ArrowUp, ArrowDown,
  Database, AlertTriangle, RefreshCw, Save, MessageCircle, Send,
} from "lucide-react";
import {
  useReactTable, getCoreRowModel, getSortedRowModel,
  getPaginationRowModel, flexRender,
  type ColumnDef, type SortingState, type PaginationState,
} from "@tanstack/react-table";
import {
  useTaskStore, type Task, type TaskStatus, type TaskPriority,
} from "../store/taskStore";
import { useProjectStore } from "../store/projectStore";
import "./Tasks.css";

const statuses: TaskStatus[] = ["Todo", "In Progress", "Review", "Completed"];
const priorities: TaskPriority[] = ["Low", "Medium", "High", "Urgent"];
const CURRENT_USER = "Aditi Kulkarni";

const emptyForm = {
  title: "",
  description: "",
  project: "",
  assignee: "",
  priority: "Medium" as TaskPriority,
  status: "Todo" as TaskStatus,
  dueDate: "",
};

type TaskForm = typeof emptyForm;

const sampleAssignees = [
  "Aditi Kulkarni", "Sumedha Tatti", "Smruthi Arun",
  "Rahul Sharma", "Priya Nair", "Arjun Kumar",
];

const sampleTitles = [
  "Design user interface", "Develop application module",
  "Perform integration testing", "Prepare project documentation",
  "Review system architecture", "Implement authentication",
  "Create database schema", "Optimize application performance",
  "Conduct usability testing", "Prepare deployment pipeline",
  "Fix reported bugs", "Update technical documentation",
  "Review pull requests", "Create dashboard components",
  "Validate application security", "Prepare test cases",
  "Improve responsive layout", "Configure application settings",
  "Conduct regression testing", "Finalize project deliverables",
];

const sampleDescriptions = [
  "Complete the assigned implementation and verify the expected output.",
  "Coordinate with the team and document the completed work.",
  "Review requirements and implement the necessary changes.",
  "Test the feature and resolve any issues identified.",
  "Prepare the module for review and integration.",
];

function formatDate(dateString: string) {
  if (!dateString) return "Not set";
  const date = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "Not set";
  return date.toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric",
  });
}

function formatCommentDate(dateString: string) {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "Unknown date";
  return date.toLocaleString("en-IN", {
    day: "numeric", month: "short", hour: "numeric", minute: "2-digit",
  });
}

function createSampleTasks(projectNames: string[]): Task[] {
  const projectList = projectNames.length
    ? projectNames
    : ["Website Redesign", "Mobile Application", "Marketing Campaign"];

  return Array.from({ length: 1000 }, (_, index) => {
    const i = index + 1;
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + ((i % 45) - 10));

    return {
      id: `demo-task-${i}`,
      title: `${sampleTitles[i % sampleTitles.length]} #${i}`,
      description: sampleDescriptions[i % sampleDescriptions.length],
      project: projectList[i % projectList.length],
      assignee: sampleAssignees[i % sampleAssignees.length],
      priority: priorities[i % priorities.length],
      status: statuses[i % statuses.length],
      dueDate: dueDate.toISOString().slice(0, 10),
      dependencies: [],
      comments: [],
      createdAt: new Date(Date.now() - i * 60 * 60 * 1000).toISOString(),
    };
  });
}

function getInitialSearchParams() {
  return new URLSearchParams(window.location.search);
}

function taskToForm(task: Task): TaskForm {
  return {
    title: task.title,
    description: task.description,
    project: task.project,
    assignee: task.assignee,
    priority: task.priority,
    status: task.status,
    dueDate: task.dueDate,
  };
}

function isFormDirty(form: TaskForm, original: TaskForm) {
  return JSON.stringify(form) !== JSON.stringify(original);
}

function isSameTask(first: Task, second: Task) {
  return JSON.stringify(first) === JSON.stringify(second);
}

export default function Tasks() {
  const tasks = useTaskStore((state) => state.tasks);
  const addTask = useTaskStore((state) => state.addTask);
  const updateTask = useTaskStore((state) => state.updateTask);
  const deleteTask = useTaskStore((state) => state.deleteTask);
  const updateTaskStatus = useTaskStore((state) => state.updateTaskStatus);
  const addComment = useTaskStore((state) => state.addComment);
  const projects = useProjectStore((state) => state.projects);

  const [search, setSearch] = useState(
    () => getInitialSearchParams().get("search") ?? ""
  );
  const [statusFilter, setStatusFilter] = useState(
    () => getInitialSearchParams().get("status") ?? "All"
  );
  const [priorityFilter, setPriorityFilter] = useState(
    () => getInitialSearchParams().get("priority") ?? "All"
  );
  const [projectFilter, setProjectFilter] = useState(
    () => getInitialSearchParams().get("project") ?? "All"
  );

  const [sorting, setSorting] = useState<SortingState>([
    { id: "dueDate", desc: false },
  ]);
  const [pagination, setPagination] = useState<PaginationState>(() => {
    const params = getInitialSearchParams();
    const pageSize = Number(params.get("pageSize"));
    return {
      pageIndex: Math.max(0, Number(params.get("page") ?? 1) - 1),
      pageSize: [10, 25, 50, 100].includes(pageSize) ? pageSize : 10,
    };
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [form, setForm] = useState<TaskForm>(emptyForm);
  const [originalForm, setOriginalForm] = useState<TaskForm>(emptyForm);
  const [originalTask, setOriginalTask] = useState<Task | null>(null);
  const [conflictTask, setConflictTask] = useState<Task | null>(null);
  const [conflictMessage, setConflictMessage] = useState("");

  const [commentTask, setCommentTask] = useState<Task | null>(null);
  const [commentText, setCommentText] = useState("");

  const dirty = isModalOpen && isFormDirty(form, originalForm);

  const mockTasks = useMemo(
    () => createSampleTasks(projects.map((project) => project.name)),
    [projects]
  );

  const allTableTasks = useMemo(
    () => [...tasks, ...mockTasks],
    [tasks, mockTasks]
  );

  useEffect(() => {
    if (!dirty) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [dirty]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (statusFilter !== "All") params.set("status", statusFilter);
    if (priorityFilter !== "All") params.set("priority", priorityFilter);
    if (projectFilter !== "All") params.set("project", projectFilter);
    params.set("page", String(pagination.pageIndex + 1));
    params.set("pageSize", String(pagination.pageSize));

    const query = params.toString();
    window.history.replaceState(
      null,
      "",
      query ? `${window.location.pathname}?${query}` : window.location.pathname
    );
  }, [search, statusFilter, priorityFilter, projectFilter, pagination]);

  useEffect(() => {
    const restoreFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const pageSize = Number(params.get("pageSize"));
      const page = Number(params.get("page"));
      setSearch(params.get("search") ?? "");
      setStatusFilter(params.get("status") ?? "All");
      setPriorityFilter(params.get("priority") ?? "All");
      setProjectFilter(params.get("project") ?? "All");
      setPagination({
        pageIndex: Math.max(0, (page || 1) - 1),
        pageSize: [10, 25, 50, 100].includes(pageSize) ? pageSize : 10,
      });
    };
    window.addEventListener("popstate", restoreFromUrl);
    return () => window.removeEventListener("popstate", restoreFromUrl);
  }, []);

  const filteredTasks = useMemo(() => {
    const searchText = search.trim().toLowerCase();
    return allTableTasks.filter((task) => {
      const matchesSearch =
        !searchText ||
        task.title.toLowerCase().includes(searchText) ||
        task.assignee.toLowerCase().includes(searchText) ||
        task.project.toLowerCase().includes(searchText) ||
        task.description.toLowerCase().includes(searchText);

      return (
        matchesSearch &&
        (statusFilter === "All" || task.status === statusFilter) &&
        (priorityFilter === "All" || task.priority === priorityFilter) &&
        (projectFilter === "All" || task.project === projectFilter)
      );
    });
  }, [allTableTasks, search, statusFilter, priorityFilter, projectFilter]);

  const openCreateModal = () => {
    setEditingTask(null);
    setOriginalTask(null);
    const initialForm = { ...emptyForm, project: projects[0]?.name ?? "" };
    setForm(initialForm);
    setOriginalForm(initialForm);
    setConflictTask(null);
    setConflictMessage("");
    setIsModalOpen(true);
  };

  const openEditModal = (task: Task) => {
    if (task.id.startsWith("demo-task-")) return;
    const initialForm = taskToForm(task);
    setEditingTask(task);
    setOriginalTask({ ...task });
    setForm(initialForm);
    setOriginalForm(initialForm);
    setConflictTask(null);
    setConflictMessage("");
    setIsModalOpen(true);
  };

  const closeModal = (force = false) => {
    if (!force && dirty) {
      const confirmed = window.confirm(
        "You have unsaved changes. Are you sure you want to discard them?"
      );
      if (!confirmed) return;
    }
    setIsModalOpen(false);
    setEditingTask(null);
    setOriginalTask(null);
    setForm(emptyForm);
    setOriginalForm(emptyForm);
    setConflictTask(null);
    setConflictMessage("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.title.trim() || !form.project || !form.assignee.trim()) return;

    if (editingTask && originalTask) {
      const latestTask = tasks.find((task) => task.id === editingTask.id);

      if (!latestTask) {
        setConflictMessage(
          "This task was deleted after you opened it. Your changes have not been saved."
        );
        setConflictTask(null);
        return;
      }

      if (!isSameTask(latestTask, originalTask)) {
        setConflictTask(latestTask);
        setConflictMessage(
          "This task was changed elsewhere after you opened it. Review the latest version before saving."
        );
        return;
      }

      updateTask(editingTask.id, {
        ...form,
        title: form.title.trim(),
        assignee: form.assignee.trim(),
      });
      closeModal(true);
      return;
    }

    addTask({
      ...form,
      title: form.title.trim(),
      assignee: form.assignee.trim(),
      dependencies: [],
    });
    closeModal(true);
  };

  const reloadLatestTask = () => {
    if (!conflictTask) {
      closeModal(true);
      return;
    }
    const latestForm = taskToForm(conflictTask);
    setEditingTask(conflictTask);
    setOriginalTask({ ...conflictTask });
    setForm(latestForm);
    setOriginalForm(latestForm);
    setConflictTask(null);
    setConflictMessage("");
  };

  const keepMyVersion = () => {
    if (!conflictTask || !editingTask) return;
    const confirmed = window.confirm(
      "This will overwrite the latest saved task with your version. Continue?"
    );
    if (!confirmed) return;

    const latestTask = tasks.find((task) => task.id === editingTask.id);
    if (!latestTask) {
      setConflictMessage("The task no longer exists. Your version cannot be saved.");
      setConflictTask(null);
      return;
    }

    updateTask(latestTask.id, {
      ...form,
      title: form.title.trim(),
      assignee: form.assignee.trim(),
    });
    closeModal(true);
  };

  const handleDelete = (task: Task) => {
    if (task.id.startsWith("demo-task-")) return;
    if (window.confirm(`Are you sure you want to delete "${task.title}"?`)) {
      deleteTask(task.id);
    }
  };

  const handleStatusChange = (task: Task, status: TaskStatus) => {
    if (task.id.startsWith("demo-task-")) return;

    if (
      status === "Completed" &&
      task.dependencies.some((dependencyId) => {
        const dependency = tasks.find((item) => item.id === dependencyId);
        return dependency && dependency.status !== "Completed";
      })
    ) {
      window.alert("Complete this task's dependencies before completing it.");
      return;
    }

    updateTaskStatus(task.id, status);
  };

  const openComments = (task: Task) => {
    if (task.id.startsWith("demo-task-")) return;
    setCommentTask(task);
    setCommentText("");
  };

  const submitComment = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!commentTask || !commentText.trim()) return;
    addComment(commentTask.id, CURRENT_USER, commentText.trim());
    setCommentText("");
    const latest = useTaskStore.getState().tasks.find(
      (task) => task.id === commentTask.id
    );
    if (latest) setCommentTask(latest);
  };

  useEffect(() => {
    if (!commentTask) return;
    const latest = tasks.find((task) => task.id === commentTask.id);
    if (latest) setCommentTask(latest);
  }, [tasks, commentTask?.id]);

  const columns = useMemo<ColumnDef<Task>[]>(() => [
    {
      accessorKey: "title",
      header: "Task",
      cell: ({ row }) => (
        <div className="task-title-cell">
          <strong>{row.original.title}</strong>
          <span>{row.original.description || "No description"}</span>
        </div>
      ),
    },
    { accessorKey: "project", header: "Project" },
    {
      accessorKey: "assignee",
      header: "Assignee",
      cell: ({ row }) => (
        <div className="task-assignee">
          <span className="assignee-avatar">
            {row.original.assignee.charAt(0).toUpperCase()}
          </span>
          {row.original.assignee}
        </div>
      ),
    },
    {
      accessorKey: "priority",
      header: "Priority",
      cell: ({ row }) => (
        <span className={`priority-badge priority-${row.original.priority.toLowerCase()}`}>
          {row.original.priority}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const task = row.original;
        const isDemo = task.id.startsWith("demo-task-");
        return (
          <select
            className={`status-select status-${task.status.toLowerCase().replace(" ", "-")}`}
            value={task.status}
            disabled={isDemo}
            onChange={(event) =>
              handleStatusChange(task, event.target.value as TaskStatus)
            }
            aria-label={`Change status for ${task.title}`}
          >
            {statuses.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        );
      },
    },
    {
      accessorKey: "dueDate",
      header: "Due Date",
      cell: ({ row }) => (
        <span className="task-due-date">{formatDate(row.original.dueDate)}</span>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      enableSorting: false,
      cell: ({ row }) => {
        const task = row.original;
        const isDemo = task.id.startsWith("demo-task-");
        if (isDemo) {
          return <span style={{ color: "#999", fontSize: "11px" }}>Sample data</span>;
        }
        return (
          <div className="task-actions">
            <button
              className="task-icon-btn"
              onClick={() => openComments(task)}
              title="View and add comments"
              type="button"
            >
              <MessageCircle size={16} />
              {task.comments.length > 0 && (
                <span style={{ fontSize: 10 }}>{task.comments.length}</span>
              )}
            </button>
            <button
              className="task-icon-btn edit"
              onClick={() => openEditModal(task)}
              title="Edit task"
              type="button"
            >
              <Pencil size={16} />
            </button>
            <button
              className="task-icon-btn delete"
              onClick={() => handleDelete(task)}
              title="Delete task"
              type="button"
            >
              <Trash2 size={16} />
            </button>
          </div>
        );
      },
    },
  ], [tasks, projects]);

  const table = useReactTable({
    data: filteredTasks,
    columns,
    state: { sorting, pagination },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const completedCount = tasks.filter((task) => task.status === "Completed").length;
  const inProgressCount = tasks.filter((task) => task.status === "In Progress").length;
  const todoCount = tasks.filter((task) => task.status === "Todo").length;
  const totalPages = table.getPageCount();

  const changeFilter = (callback: () => void) => {
    callback();
    setPagination((previous) => ({ ...previous, pageIndex: 0 }));
  };

  return (
    <div className="tasks-page">
      <div className="tasks-heading">
        <div>
          <p className="tasks-eyebrow">WORKSPACE / TASKS</p>
          <h1>Task Management</h1>
          <p className="tasks-subtitle">Organise, track and manage all your team's tasks.</p>
        </div>
        <button className="add-task-btn" onClick={openCreateModal}>
          <Plus size={18} /> Create Task
        </button>
      </div>

      <div className="task-stats">
        <div className="task-stat-card">
          <div className="task-stat-icon purple"><ListTodo size={20} /></div>
          <div><p>Total Tasks</p><h2>{tasks.length}</h2></div>
        </div>
        <div className="task-stat-card">
          <div className="task-stat-icon blue"><ListTodo size={20} /></div>
          <div><p>In Progress</p><h2>{inProgressCount}</h2></div>
        </div>
        <div className="task-stat-card">
          <div className="task-stat-icon orange"><CalendarDays size={20} /></div>
          <div><p>To Do</p><h2>{todoCount}</h2></div>
        </div>
        <div className="task-stat-card">
          <div className="task-stat-icon green"><ListTodo size={20} /></div>
          <div><p>Completed</p><h2>{completedCount}</h2></div>
        </div>
      </div>

      <div className="tasks-toolbar">
        <div className="task-search">
          <Search size={18} />
          <input
            value={search}
            placeholder="Search tasks, assignees or projects..."
            onChange={(event) => changeFilter(() => setSearch(event.target.value))}
          />
        </div>
        <select value={statusFilter} onChange={(event) =>
          changeFilter(() => setStatusFilter(event.target.value))}>
          <option value="All">All Statuses</option>
          {statuses.map((status) => <option key={status}>{status}</option>)}
        </select>
        <select value={priorityFilter} onChange={(event) =>
          changeFilter(() => setPriorityFilter(event.target.value))}>
          <option value="All">All Priorities</option>
          {priorities.map((priority) => <option key={priority}>{priority}</option>)}
        </select>
        <select value={projectFilter} onChange={(event) =>
          changeFilter(() => setProjectFilter(event.target.value))}>
          <option value="All">All Projects</option>
          {projects.map((project) => (
            <option key={project.id} value={project.name}>{project.name}</option>
          ))}
        </select>
      </div>

      <div className="tasks-table-container">
        <div className="tasks-table-heading">
          <div>
            <h2>All Tasks</h2>
            <span>{filteredTasks.length.toLocaleString("en-IN")} tasks found</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 7, color: "#77738f", fontSize: 12 }}>
            <Database size={15} /> {mockTasks.length.toLocaleString("en-IN")} sample records
          </div>
        </div>

        <div className="tasks-table-scroll">
          <table className="tasks-table">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <th key={header.id}>
                      {header.isPlaceholder ? null : (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          disabled={!header.column.getCanSort()}
                          style={{
                            display: "inline-flex", alignItems: "center", gap: 5,
                            border: "none", background: "transparent", color: "inherit",
                            font: "inherit", cursor: header.column.getCanSort() ? "pointer" : "default",
                            padding: 0,
                          }}
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {header.column.getCanSort() && (
                            header.column.getIsSorted() === "asc" ? <ArrowUp size={13} /> :
                            header.column.getIsSorted() === "desc" ? <ArrowDown size={13} /> :
                            <ArrowUpDown size={13} />
                          )}
                        </button>
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.length ? (
                table.getRowModel().rows.map((row) => (
                  <tr key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={columns.length}>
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

        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          flexWrap: "wrap", gap: 14, padding: "17px 20px", borderTop: "1px solid #eeedf4",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 9, color: "#77738f", fontSize: 12 }}>
            <span>Rows per page</span>
            <select
              value={pagination.pageSize}
              onChange={(event) => setPagination({ pageIndex: 0, pageSize: Number(event.target.value) })}
            >
              {[10, 25, 50, 100].map((size) => <option key={size}>{size}</option>)}
            </select>
            <span>
              Showing {filteredTasks.length === 0 ? 0 : pagination.pageIndex * pagination.pageSize + 1}
              –{Math.min((pagination.pageIndex + 1) * pagination.pageSize, filteredTasks.length)}
              {" "}of {filteredTasks.length.toLocaleString("en-IN")}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button type="button" onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()} aria-label="Previous page">
              <ChevronLeft size={17} />
            </button>
            <span style={{ minWidth: 90, textAlign: "center", color: "#77738f", fontSize: 12 }}>
              Page {totalPages === 0 ? 0 : pagination.pageIndex + 1} of {totalPages}
            </span>
            <button type="button" onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()} aria-label="Next page">
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="task-modal-overlay" onClick={() => closeModal()}>
          <div className="task-modal" onClick={(event) => event.stopPropagation()}>
            <div className="task-modal-header">
              <div>
                <h2>{editingTask ? "Edit Task" : "Create New Task"}</h2>
                <p>{dirty ? "You have unsaved changes." : "Enter the details for this task."}</p>
              </div>
              <button type="button" className="task-close-btn" onClick={() => closeModal()}>
                <X size={20} />
              </button>
            </div>

            {conflictMessage && (
              <div style={{
                display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 16,
                padding: 13, border: "1px solid #f4d59b", borderRadius: 10,
                background: "#fff8e9", color: "#805a1c", fontSize: 12,
              }}>
                <AlertTriangle size={18} /> <span>{conflictMessage}</span>
              </div>
            )}

            {conflictTask && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 9, marginBottom: 16 }}>
                <button type="button" onClick={reloadLatestTask}>
                  <RefreshCw size={14} /> Reload latest version
                </button>
                <button type="button" onClick={keepMyVersion}>
                  <Save size={14} /> Overwrite with my version
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <label>Task Title *
                <input required value={form.title} onChange={(event) =>
                  setForm({ ...form, title: event.target.value })} placeholder="e.g. Design homepage" />
              </label>
              <label>Description
                <textarea rows={3} value={form.description} onChange={(event) =>
                  setForm({ ...form, description: event.target.value })} placeholder="Describe the task..." />
              </label>
              <div className="task-form-grid">
                <label>Project *
                  <select required value={form.project} onChange={(event) =>
                    setForm({ ...form, project: event.target.value })}>
                    <option value="">Select project</option>
                    {projects.map((project) => (
                      <option key={project.id} value={project.name}>{project.name}</option>
                    ))}
                  </select>
                </label>
                <label>Assignee *
                  <input required value={form.assignee} onChange={(event) =>
                    setForm({ ...form, assignee: event.target.value })} placeholder="Enter team member" />
                </label>
                <label>Priority
                  <select value={form.priority} onChange={(event) =>
                    setForm({ ...form, priority: event.target.value as TaskPriority })}>
                    {priorities.map((priority) => <option key={priority}>{priority}</option>)}
                  </select>
                </label>
                <label>Status
                  <select value={form.status} onChange={(event) =>
                    setForm({ ...form, status: event.target.value as TaskStatus })}>
                    {statuses.map((status) => <option key={status}>{status}</option>)}
                  </select>
                </label>
              </div>
              <label>Due Date
                <input type="date" value={form.dueDate} onChange={(event) =>
                  setForm({ ...form, dueDate: event.target.value })} />
              </label>
              <div className="task-modal-actions">
                <button type="button" className="cancel-task-btn" onClick={() => closeModal()}>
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

      {commentTask && (
        <div
          className="task-modal-overlay"
          onClick={() => setCommentTask(null)}
        >
          <div
            className="task-modal"
            onClick={(event) => event.stopPropagation()}
            style={{ maxWidth: 560 }}
          >
            <div className="task-modal-header">
              <div>
                <h2>Task Discussion</h2>
                <p>{commentTask.title}</p>
              </div>
              <button
                type="button"
                className="task-close-btn"
                onClick={() => setCommentTask(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{
              maxHeight: 320, overflowY: "auto", display: "flex",
              flexDirection: "column", gap: 12, padding: "8px 0 18px",
            }}>
              {commentTask.comments.length === 0 ? (
                <div style={{
                  textAlign: "center", padding: 28, color: "#77738f",
                  background: "#f8f7fb", borderRadius: 12,
                }}>
                  <MessageCircle size={28} />
                  <h3>No comments yet</h3>
                  <p>Start the discussion by adding the first comment.</p>
                </div>
              ) : (
                commentTask.comments.map((comment) => (
                  <div key={comment.id} style={{
                    padding: 13, background: "#f8f7fb",
                    borderRadius: 10, border: "1px solid #eeedf4",
                  }}>
                    <div style={{
                      display: "flex", justifyContent: "space-between",
                      gap: 10, flexWrap: "wrap", marginBottom: 7,
                    }}>
                      <strong style={{ color: "#38334f", fontSize: 13 }}>
                        {comment.author}
                      </strong>
                      <time style={{ color: "#89859b", fontSize: 11 }}>
                        {formatCommentDate(comment.date)}
                      </time>
                    </div>
                    <p style={{
                      color: "#5f5b70", fontSize: 13,
                      lineHeight: 1.5, whiteSpace: "pre-wrap",
                    }}>
                      {comment.message}
                    </p>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={submitComment}>
              <label htmlFor="task-comment-input">Add a comment</label>
              <textarea
                id="task-comment-input"
                rows={3}
                value={commentText}
                onChange={(event) => setCommentText(event.target.value)}
                placeholder="Write an update for your team..."
                required
              />
              <div className="task-modal-actions">
                <button type="button" className="cancel-task-btn"
                  onClick={() => setCommentTask(null)}>
                  Close
                </button>
                <button type="submit" className="save-task-btn"
                  disabled={!commentText.trim()}>
                  <Send size={15} /> Post Comment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
