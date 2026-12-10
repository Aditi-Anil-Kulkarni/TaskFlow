# TaskFlow – Real-Time Collaborative Project Management System

TaskFlow is a React and TypeScript-based project management application designed to help teams organize projects, manage tasks, monitor progress, and collaborate through a centralized workspace.

## Features

### 1. Dashboard
- Project and task statistics.
- Task completion and overdue tracking.
- Task distribution charts.
- Weekly task performance visualization.
- Recent projects and task overview.
- Live analytics based on locally stored project and task data.

### 2. Project Management
- Create, edit, and delete projects.
- Track project progress.
- Manage project status and deadlines.
- Search and filter projects.

### 3. Task Management
- Create, update, and delete tasks.
- Assign tasks to team members.
- Set priorities: Low, Medium, High, and Urgent.
- Manage task statuses: Todo, In Progress, Review, and Completed.
- Add task descriptions, deadlines, and dependencies.
- Add comments to task discussions.

### 4. Kanban Board
- Visual task management using Kanban columns.
- Drag-and-drop task movement.
- Synchronized task status updates.

### 5. Calendar
- Monthly calendar interface.
- View tasks according to due dates.
- Navigate between months.
- Monitor upcoming and overdue tasks.

### 6. Team Management
- View team members.
- Monitor assigned, completed, and pending tasks.
- Track individual workloads.

### 7. Activity and Notifications
- Activity timeline for task operations.
- Track task creation, updates, status changes, and comments.
- Notification center with unread tracking.
- Simulated team presence.

### 8. Authentication and Role-Based Navigation
- Demo login interface.
- Three user roles:
  - Admin
  - Project Manager
  - Team Member
- Role-based navigation.
- Session persistence using browser local storage.
- Logout functionality.

### 9. Advanced State Management
- Zustand-based global state management.
- Persistent project and task data.
- Undo and redo functionality.
- Keyboard shortcuts: Ctrl + Z and Ctrl + Y.
- Unsaved-change warnings and task conflict detection.

### 10. Advanced Task Table
- Search and filtering.
- Sorting and pagination.
- URL-based table state.
- Generated sample records for testing large task lists.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, TypeScript |
| Build Tool | Vite |
| Styling | CSS |
| State Management | Zustand |
| Charts | Recharts |
| Icons | Lucide React |
| Tables | TanStack Table |
| Drag and Drop | dnd-kit |
| Date Utilities | date-fns |
| Notifications | Sonner |
| Routing | React Router DOM |

## Project Structure

```text
TaskFlow/
│
├── public/
├── src/
│   ├── components/
│   │   └── NotificationCenter.tsx
│   │
│   ├── pages/
│   │   ├── Dashboard.tsx
│   │   ├── Projects.tsx
│   │   ├── Tasks.tsx
│   │   ├── Kanban.tsx
│   │   ├── Calendar.tsx
│   │   ├── TeamMembers.tsx
│   │   └── Activity.tsx
│   │
│   ├── store/
│   │   ├── projectStore.ts
│   │   └── taskStore.ts
│   │
│   ├── App.tsx
│   ├── App.css
│   ├── index.css
│   └── main.tsx
│
├── index.html
├── package.json
└── README.md
```

## Installation and Setup

### Prerequisites
- Node.js
- npm
- Visual Studio Code (recommended)

### Steps

1. Clone the repository:

```bash
git clone https://github.com/Aditi-Anil-Kulkarni/TaskFlow.git
```

2. Navigate to the project folder:

```bash
cd TaskFlow
```

3. Install dependencies:

```bash
npm install
```

4. Start the development server:

```bash
npm run dev
```

5. Open the local URL displayed in your terminal, usually:

```text
http://localhost:5173/
```

## Demo Access

TaskFlow provides a demo login interface.

Enter a name and select one of the available roles:

- Admin
- Project Manager
- Team Member

The application demonstrates role-based navigation and browser-based session persistence.

## Data Storage and Implementation

The application uses Zustand for centralized state management and browser local storage for persistence.

Project and task data are maintained on the client side. Generated sample task records are used to demonstrate table performance and pagination.

Authentication, notifications, and team presence are demonstration implementations and are not connected to a production backend.

## Future Enhancements

- Backend integration and secure authentication.
- Real-time collaboration using WebSockets.
- Database integration.
- File attachments and document sharing.
- Advanced reporting and analytics.
- Cloud deployment and multi-user synchronization.

## Author

**Aditi Anil Kulkarni**

GitHub: https://github.com/Aditi-Anil-Kulkarni

LinkedIn: https://www.linkedin.com/in/aditi-anil-kulkarni-14b472365/

---

*TaskFlow – Plan better. Collaborate smarter. Deliver faster.*