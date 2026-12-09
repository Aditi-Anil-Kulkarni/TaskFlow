
import { useMemo } from "react";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  CalendarDays,
  GripVertical,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import {
  useTaskStore,
  type Task,
  type TaskStatus,
} from "../store/taskStore";
import "./Kanban.css";

const columns: {
  id: TaskStatus;
  title: string;
  color: string;
}[] = [
  { id: "Todo", title: "To Do", color: "#9293a5" },
  { id: "In Progress", title: "In Progress", color: "#3984df" },
  { id: "Review", title: "Review", color: "#d99532" },
  { id: "Completed", title: "Completed", color: "#279b61" },
];

function TaskCard({ task }: { task: Task }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: task.id,
  });

  const style = {
    transform: transform
      ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
      : undefined,
    opacity: isDragging ? 0.45 : 1,
    zIndex: isDragging ? 10 : 1,
  };

  return (
    <article
      ref={setNodeRef}
      style={style}
      className={`kanban-card ${isDragging ? "dragging" : ""}`}
    >
      <div className="kanban-card-top">
        <span
          className={`priority-badge priority-${task.priority.toLowerCase()}`}
        >
          {task.priority}
        </span>

        <button
          type="button"
          className="drag-handle"
          aria-label={`Drag ${task.title}`}
          {...listeners}
          {...attributes}
        >
          <GripVertical size={17} />
        </button>
      </div>

      <h3>{task.title}</h3>

      <p className="kanban-description">
        {task.description || "No description provided."}
      </p>

      <div className="kanban-project">
        {task.project}
      </div>

      <div className="kanban-card-footer">
        <div className="kanban-assignee">
          <span className="kanban-avatar">
            {task.assignee.charAt(0).toUpperCase()}
          </span>
          <span>{task.assignee}</span>
        </div>

        {task.dueDate && (
          <span className="kanban-date">
            <CalendarDays size={13} />
            {new Date(`${task.dueDate}T00:00:00`).toLocaleDateString(
              "en-GB",
              { day: "2-digit", month: "short" }
            )}
          </span>
        )}
      </div>

      {task.dependencies.length > 0 && (
        <div className="kanban-dependency">
          <AlertCircle size={13} />
          {task.dependencies.length} dependency
          {task.dependencies.length > 1 ? "ies" : ""}
        </div>
      )}
    </article>
  );
}

function KanbanColumn({
  column,
  tasks,
}: {
  column: (typeof columns)[number];
  tasks: Task[];
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
  });

  return (
    <section
      ref={setNodeRef}
      className={`kanban-column ${isOver ? "column-over" : ""}`}
    >
      <div className="kanban-column-header">
        <div className="kanban-column-title">
          <span
            className="kanban-status-dot"
            style={{ background: column.color }}
          />
          <h2>{column.title}</h2>
          <span className="kanban-count">{tasks.length}</span>
        </div>
      </div>

      <div className="kanban-column-content">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} />
        ))}

        {tasks.length === 0 && (
          <div className="kanban-empty">
            Drop tasks here
          </div>
        )}
      </div>
    </section>
  );
}

export default function Kanban() {
  const tasks = useTaskStore((state) => state.tasks);
  const updateTaskStatus = useTaskStore(
    (state) => state.updateTaskStatus
  );

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    })
  );

  const groupedTasks = useMemo(() => {
    return columns.map((column) => ({
      column,
      tasks: tasks.filter((task) => task.status === column.id),
    }));
  }, [tasks]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) return;

    const task = tasks.find((item) => item.id === active.id);
    if (!task) return;

    const destination = columns.find(
      (column) => column.id === over.id
    );

    if (!destination || task.status === destination.id) return;

    const incompleteDependencies = task.dependencies.filter(
      (dependencyId) => {
        const dependencyTask = tasks.find(
          (item) => item.id === dependencyId
        );

        return (
          !dependencyTask ||
          dependencyTask.status !== "Completed"
        );
      }
    );

    if (
      destination.id !== "Todo" &&
      incompleteDependencies.length > 0
    ) {
      window.alert(
        "This task cannot move forward because one or more dependent tasks are not completed yet."
      );
      return;
    }

    updateTaskStatus(task.id, destination.id);
  };

  const completedCount = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  return (
    <div className="kanban-page">
      <div className="kanban-heading">
        <div>
          <p className="kanban-eyebrow">WORKSPACE / KANBAN BOARD</p>
          <h1>Kanban Board</h1>
          <p className="kanban-subtitle">
            Visualise your workflow and move tasks through each stage.
          </p>
        </div>

        <div className="kanban-summary">
          <div>
            <CheckCircle2 size={17} />
            <span>{completedCount} of {tasks.length} completed</span>
          </div>
          <div className="kanban-progress-track">
            <div
              className="kanban-progress-fill"
              style={{
                width: tasks.length
                  ? `${(completedCount / tasks.length) * 100}%`
                  : "0%",
              }}
            />
          </div>
        </div>
      </div>

      <div className="kanban-board-info">
        <span>
          <GripVertical size={16} />
          Drag a task using its handle to change its status.
        </span>
        <span>{tasks.length} total tasks</span>
      </div>

      <DndContext
        sensors={sensors}
        onDragEnd={handleDragEnd}
      >
        <div className="kanban-board">
          {groupedTasks.map(({ column, tasks: columnTasks }) => (
            <KanbanColumn
              key={column.id}
              column={column}
              tasks={columnTasks}
            />
          ))}
        </div>
      </DndContext>
    </div>
  );
}
