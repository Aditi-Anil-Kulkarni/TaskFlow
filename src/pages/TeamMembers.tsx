
import { useMemo, useState } from "react";
import {
  Users,
  Search,
  Mail,
  ClipboardList,
  CircleCheck,
  Clock3,
  UserRound,
  X,
} from "lucide-react";
import { useTaskStore } from "../store/taskStore";
import "./TeamMembers.css";

const teamMembers = [
  {
    name: "Aditi Kulkarni",
    role: "Project Lead",
    email: "aditi@taskflow.com",
    initials: "AK",
    color: "purple",
  },
  {
    name: "Sumedha Tatti",
    role: "Developer",
    email: "sumedha@taskflow.com",
    initials: "ST",
    color: "blue",
  },
  {
    name: "Smruthi Arun",
    role: "UI/UX Designer",
    email: "smruthi@taskflow.com",
    initials: "SA",
    color: "pink",
  },
  {
    name: "Rahul Sharma",
    role: "Marketing Specialist",
    email: "rahul@taskflow.com",
    initials: "RS",
    color: "orange",
  },
];

export default function TeamMembers() {
  const tasks = useTaskStore((state) => state.tasks);
  const [search, setSearch] = useState("");
  const [selectedMember, setSelectedMember] = useState<string | null>(null);

  const members = useMemo(() => {
    return teamMembers.map((member) => {
      const assignedTasks = tasks.filter(
        (task) => task.assignee.toLowerCase() === member.name.toLowerCase()
      );

      const completed = assignedTasks.filter(
        (task) => task.status === "Completed"
      ).length;

      const pending = assignedTasks.filter(
        (task) => task.status !== "Completed"
      ).length;

      return {
        ...member,
        assignedTasks,
        completed,
        pending,
        total: assignedTasks.length,
        workload:
          assignedTasks.length === 0
            ? 0
            : Math.min(100, Math.round((pending / 10) * 100)),
      };
    });
  }, [tasks]);

  const filteredMembers = members.filter(
    (member) =>
      member.name.toLowerCase().includes(search.toLowerCase()) ||
      member.role.toLowerCase().includes(search.toLowerCase())
  );

  const activeMember = members.find(
    (member) => member.name === selectedMember
  );

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  return (
    <div className="team-page">
      <div className="team-heading">
        <div>
          <span className="team-eyebrow">WORKSPACE / PEOPLE</span>
          <h1>Team Members</h1>
          <p>Manage your team and track individual workloads.</p>
        </div>

        <div className="team-total">
          <Users size={18} />
          <span>{members.length} Members</span>
        </div>
      </div>

      <div className="team-summary">
        <div className="team-summary-card">
          <div className="team-summary-icon purple">
            <Users size={20} />
          </div>
          <div>
            <span>Total Members</span>
            <h2>{members.length}</h2>
          </div>
        </div>

        <div className="team-summary-card">
          <div className="team-summary-icon blue">
            <ClipboardList size={20} />
          </div>
          <div>
            <span>Total Assigned Tasks</span>
            <h2>{totalTasks}</h2>
          </div>
        </div>

        <div className="team-summary-card">
          <div className="team-summary-icon green">
            <CircleCheck size={20} />
          </div>
          <div>
            <span>Completed Tasks</span>
            <h2>{completedTasks}</h2>
          </div>
        </div>

        <div className="team-summary-card">
          <div className="team-summary-icon orange">
            <Clock3 size={20} />
          </div>
          <div>
            <span>Pending Tasks</span>
            <h2>{totalTasks - completedTasks}</h2>
          </div>
        </div>
      </div>

      <div className="team-toolbar">
        <div>
          <h2>Our Team</h2>
          <p>View member details and assigned work.</p>
        </div>

        <div className="team-search">
          <Search size={17} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search members..."
          />
        </div>
      </div>

      <div className="team-grid">
        {filteredMembers.map((member) => (
          <div className="member-card" key={member.name}>
            <div className="member-card-top">
              <div className={`member-avatar ${member.color}`}>
                {member.initials}
              </div>
              <span className="member-active">
                <span />
                Team Member
              </span>
            </div>

            <h3>{member.name}</h3>
            <p className="member-role">{member.role}</p>

            <div className="member-email">
              <Mail size={14} />
              {member.email}
            </div>

            <div className="member-stats">
              <div>
                <strong>{member.total}</strong>
                <span>Assigned</span>
              </div>
              <div>
                <strong>{member.completed}</strong>
                <span>Completed</span>
              </div>
              <div>
                <strong>{member.pending}</strong>
                <span>Pending</span>
              </div>
            </div>

            <div className="workload-heading">
              <span>Pending workload</span>
              <strong>{member.workload}%</strong>
            </div>

            <div className="workload-track">
              <div
                className="workload-fill"
                style={{ width: `${member.workload}%` }}
              />
            </div>

            <button
              className="member-details-button"
              onClick={() => setSelectedMember(member.name)}
            >
              View Tasks
            </button>
          </div>
        ))}
      </div>

      {filteredMembers.length === 0 && (
        <div className="team-empty">
          <UserRound size={32} />
          <h3>No members found</h3>
          <p>Try searching with another name or role.</p>
        </div>
      )}

      {activeMember && (
        <div
          className="member-modal-overlay"
          onClick={() => setSelectedMember(null)}
        >
          <div
            className="member-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="member-modal-header">
              <div>
                <h2>{activeMember.name}</h2>
                <p>{activeMember.role}</p>
              </div>
              <button
                className="member-close"
                onClick={() => setSelectedMember(null)}
                aria-label="Close member details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="member-modal-stats">
              <div>
                <strong>{activeMember.total}</strong>
                <span>Total</span>
              </div>
              <div>
                <strong>{activeMember.completed}</strong>
                <span>Completed</span>
              </div>
              <div>
                <strong>{activeMember.pending}</strong>
                <span>Pending</span>
              </div>
            </div>

            <h3 className="member-task-heading">Assigned Tasks</h3>

            {activeMember.assignedTasks.length === 0 ? (
              <div className="member-no-tasks">
                No tasks assigned to this member yet.
              </div>
            ) : (
              <div className="member-task-list">
                {activeMember.assignedTasks.map((task) => (
                  <div className="member-task-item" key={task.id}>
                    <div>
                      <strong>{task.title}</strong>
                      <span>{task.project}</span>
                    </div>
                    <span
                      className={`member-task-status ${task.status
                        .toLowerCase()
                        .replace(" ", "-")}`}
                    >
                      {task.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
