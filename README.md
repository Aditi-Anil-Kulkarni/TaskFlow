# TaskFlow – Real-Time Collaborative Project Management System

TaskFlow is a React and TypeScript-based project management application designed to simplify project planning, task tracking, team coordination and progress monitoring through an interactive dashboard.

The application provides multiple ways to manage tasks, including a table view, Kanban board and calendar. It uses centralized state management to maintain consistency across different modules and provides features such as task dependencies, activity tracking, notifications, undo/redo and data visualization.

## Live Demo

- **Live Application:** https://taskflow-deployment-rayvo75e2-aditi-anil-kulkarni.vercel.app
- **GitHub Repository:** https://github.com/Aditi-Anil-Kulkarni/TaskFlow

## 1. Project Overview

TaskFlow provides a centralized workspace for managing projects, tasks, deadlines and team activities.

The main objectives are:

- Simplify project and task management.
- Track task progress and priorities.
- Organize work through multiple task views.
- Maintain consistent application data across modules.
- Monitor team activities and project progress.
- Provide an interactive and responsive user interface.

## 2. Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, TypeScript |
| Build Tool | Vite |
| State Management | Zustand |
| Data Persistence | Zustand Persist, Browser Local Storage |
| Routing | React Router DOM |
| UI Icons | Lucide React |
| Charts | Recharts |
| Data Tables | TanStack Table |
| Drag and Drop | dnd-kit |
| Date Utilities | date-fns |
| Notifications | Sonner |
| Styling | CSS |
| Deployment | Vercel |
| Version Control | Git and GitHub |

## 3. Application Features

### 3.1 Authentication and Role Management

- Login interface with user name and role selection.
- Supports Admin, Project Manager and Team Member demo roles.
- Role-based navigation and module visibility.
- Session information stored in browser local storage.
- User profile page with editable profile details.

**Note:** Authentication is implemented as a frontend demonstration. It does not use a production authentication server or password-based verification.

### 3.2 Project Management

- Create, view, edit and delete projects.
- Display project descriptions and managers.
- Track project status and completion percentage.
- Set project deadlines.
- Search and filter projects.
- View project progress through interactive project cards.

### 3.3 Task Management

- Create, edit and delete tasks.
- Assign tasks to team members.
- Set task priorities: Low, Medium, High and Urgent.
- Manage task statuses:
  - Todo
  - In Progress
  - Review
  - Completed
- Set task descriptions and due dates.
- Add comments to tasks.
- Configure task dependencies.
- Prevent task completion when its dependencies are incomplete.
- Track overdue and upcoming tasks.

### 3.4 Multiple Task Views

**Table View**
- Display tasks in a structured data table.
- Search and filter tasks.
- Sort task records.
- Pagination and configurable page sizes.
- URL-based search and pagination state.
- Generated sample records to demonstrate large datasets.

**Kanban Board**
- Organize tasks into status-based columns.
- Drag and drop tasks between columns.
- Synchronize status changes with the task store.
- Apply dependency validation before task movement.

**Calendar View**
- Display tasks according to their due dates.
- Navigate between months.
- View task details and status.
- Identify overdue and upcoming tasks.

### 3.5 State Management

Zustand is used for centralized application state management.

The task store manages:
- Task creation, updates and deletion.
- Task status changes.
- Task comments.
- Activity logs.
- Undo and redo functionality.
- Task history.

The project store manages project-related information and operations.

Zustand Persist is used to maintain application data across browser sessions through local storage.

Changes made to tasks are reflected across the different application modules through shared state.

### 3.6 Collaboration and Notifications

- Notification panel with unread notification count.
- Activity-based notifications.
- Mark notifications as read.
- Clear read notifications.
- Simulated team presence indicators.
- Activity feed showing task-related changes.

**Note:** Collaboration and team presence are simulated on the frontend. The application does not currently use WebSockets or a shared real-time backend.

### 3.7 Dashboard and Analytics

The dashboard provides an overview of project and task progress.

It includes:
- Total projects.
- Active and completed projects.
- Total tasks.
- Pending and in-progress tasks.
- Task status distribution.
- Project progress.
- Weekly task activity charts.
- Recent projects and tasks.

Charts are implemented using Recharts and reflect the application's stored data.

### 3.8 Activity History

The activity module maintains a chronological record of task-related operations, including:

- Task creation.
- Task updates.
- Status changes.
- Task deletion.
- Comment additions.
- Undo and redo operations.

Activity records include the responsible user, task information, timestamps and descriptions.

### 3.9 Team Management

- Display team member profiles.
- View assigned task counts.
- Track completed and pending tasks.
- Search team members.
- View tasks assigned to individual members.

## 4. Application Architecture

The application follows a modular component-based architecture.

### Folder Structure

```text
TaskFlow/
│
├── public/
│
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
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

### Architecture Explanation

- **App.tsx:** Main application layout, navigation, login interface and profile integration.
- **components/:** Reusable interface components such as the notification center.
- **pages/:** Individual application modules and their user interfaces.
- **store/:** Centralized Zustand stores for project and task data.
- **CSS files:** Styling and responsive layouts for the application.

## 5. State Management and Data Flow

TaskFlow uses Zustand to maintain shared application state.

The general data flow is:

1. A user performs an operation through a page or component.
2. The corresponding Zustand store action is invoked.
3. The store updates the application state.
4. Components subscribed to the updated state re-render.
5. Zustand Persist saves the updated state to browser local storage.

This approach helps maintain consistent task information across the table, Kanban board, calendar, dashboard and activity modules.

### Undo and Redo

The task store maintains previous and future task states to support undo and redo operations. A limited history of task changes is maintained.

## 6. API Integration and Data Handling

The current version uses frontend-managed state and generated sample data.

- Zustand manages application data.
- Browser local storage provides persistence.
- Generated mock records demonstrate table handling with a large dataset.
- Sample task records are used to demonstrate filtering, sorting and pagination.

**Backend integration:** No external backend API or database is currently connected. The application is structured around frontend state management and can be extended to integrate REST APIs or other backend services.

## 7. Authentication and Authorization Workflow

The application provides a demonstration login interface.

Users can:
1. Enter a display name.
2. Select a role.
3. Access the application workspace.
4. Navigate through role-dependent modules.
5. Update their profile information.

### Demo Access

No fixed username or password is required in the current demo login interface.

Users can enter a display name and select one of the available roles.

**Security limitation:** This is client-side demonstration authentication, not production-grade authentication or server-enforced authorization.

## 8. Error Handling and Application Behaviour

The application includes frontend handling for important user interactions, such as:

- Confirmation before deletion.
- Unsaved form change warnings.
- Conflict detection when editing tasks.
- Reloading the latest task data after a detected conflict.
- Dependency validation before completing tasks.
- Undo and redo for task changes.
- Empty and filtered task views.
- Persistent task and project state.

These mechanisms are implemented at the frontend level. Network failure handling and server-side conflict resolution are outside the current implementation because no backend service is connected.

## 9. Performance Considerations

The application demonstrates several techniques for handling larger frontend datasets:

- TanStack Table for structured data management.
- Pagination for displaying task records.
- Generated sample records for large-table demonstrations.
- Centralized state management.
- Modular component architecture.
- dnd-kit for drag-and-drop interactions.
- Vite for development and production builds.

The task table includes 1,000 generated sample records to demonstrate filtering, sorting and pagination behaviour.

## 10. Installation and Setup

### Prerequisites

- Node.js
- npm
- Git
- Visual Studio Code or another code editor

### Clone the Repository

```bash
git clone https://github.com/Aditi-Anil-Kulkarni/TaskFlow.git
```

### Navigate to the Project

```bash
cd TaskFlow
```

### Install Dependencies

```bash
npm install
```

### Start the Development Server

```bash
npm run dev
```

Open the local development URL provided by Vite, usually:

```text
http://localhost:5173/
```

### Create a Production Build

```bash
npm run build
```

### Preview the Production Build

```bash
npm run preview
```

## 11. Testing Instructions

The following manual checks can be performed using the application:

| Test Scenario | Expected Result |
|---|---|
| Login with a selected role | Workspace opens |
| Navigate between modules | Correct page is displayed |
| Create a project | Project appears in the project list |
| Edit a project | Updated information is displayed |
| Create a task | Task appears in task management |
| Update task status | Status changes across task views |
| Change task priority | Updated priority is displayed |
| Add a task comment | Comment appears in task discussion |
| Move a task in Kanban | Task status is updated |
| Move between calendar months | Calendar dates update |
| Filter and search tasks | Matching records are displayed |
| Change task dependencies | Dependency information is maintained |
| Attempt completion with incomplete dependencies | Completion is prevented |
| Undo and redo task changes | Previous and restored states are displayed |
| View activity history | Recorded task activities are displayed |
| Refresh the application | Persisted browser data is restored |

These are manual functional checks. An automated test suite is not currently included.

## 12. Deployment

The application is deployed using Vercel.

- **Deployment Platform:** Vercel
- **Build Tool:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

Live deployment:

https://taskflow-deployment-rayvo75e2-aditi-anil-kulkarni.vercel.app

## 13. Future Enhancements

Potential improvements include:

- Backend API and database integration.
- Secure authentication and protected server-side routes.
- WebSocket-based real-time collaboration.
- Multi-user task synchronization.
- File attachments and task labels.
- Advanced analytics and customizable dashboards.
- Expanded calendar and timeline scheduling.
- Automated unit and integration testing.
- More comprehensive error and network recovery handling.

## 14. Conclusion

TaskFlow demonstrates the development of a modular project management frontend using React, TypeScript and Zustand.

It brings together project management, task tracking, Kanban workflows, calendar scheduling, team management, notifications, activity history and analytics in one application.

The project focuses on reusable components, centralized state management, interactive user workflows and a responsive interface, providing a foundation for future expansion into a complete collaborative project management platform.

---

**Developed as a Frontend Candidate Project**

**Repository:** https://github.com/Aditi-Anil-Kulkarni/TaskFlow
