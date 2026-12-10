# TaskFlow – Test Cases

## 1. Introduction

This document describes the manual functional test cases used to verify the major workflows of the TaskFlow project management application.

**Testing Type:** Manual Functional Testing  
**Application:** TaskFlow – Project Management System  
**Technology:** React, TypeScript, Zustand

## 2. Functional Test Cases

| Test ID | Module | Test Scenario | Expected Result |
|---|---|---|---|
| TC-01 | Authentication | Open the application and enter a display name. | Login interface accepts the display name. |
| TC-02 | Authentication | Select a user role and log in. | Workspace opens with role-dependent navigation. |
| TC-03 | Profile | Open My Profile and update profile details. | Updated profile information is saved. |
| TC-04 | Dashboard | Open the dashboard. | Project and task statistics are displayed. |
| TC-05 | Projects | Create a new project. | New project appears in the project list. |
| TC-06 | Projects | Edit an existing project. | Updated project details are displayed. |
| TC-07 | Projects | Delete a project. | Project is removed after confirmation. |
| TC-08 | Projects | Search and filter projects. | Matching projects are displayed. |
| TC-09 | Tasks | Create a new task with required details. | Task is added to the task list. |
| TC-10 | Tasks | Edit an existing task. | Updated task details are saved. |
| TC-11 | Tasks | Delete a task. | Task is removed after confirmation. |
| TC-12 | Tasks | Change task priority. | Updated priority is displayed. |
| TC-13 | Tasks | Change task status. | Updated status is reflected in the task view. |
| TC-14 | Tasks | Add a comment to a task. | Comment appears in task discussion. |
| TC-15 | Tasks | Search for a task by title. | Matching task records are displayed. |
| TC-16 | Tasks | Filter tasks by status, priority or project. | Only matching records are displayed. |
| TC-17 | Dependencies | Attempt to complete a task with incomplete dependencies. | Task completion is prevented. |
| TC-18 | Kanban | Drag a task to another status column. | Task status is updated. |
| TC-19 | Calendar | Navigate between calendar months. | Calendar displays the selected month. |
| TC-20 | Calendar | Select a task on the calendar. | Task details are displayed. |
| TC-21 | Team Members | Open the team members module. | Team member profiles and task statistics appear. |
| TC-22 | Activity | Open the activity history. | Recorded task activities appear chronologically. |
| TC-23 | Notifications | Open the notification panel. | Available notifications and unread count are displayed. |
| TC-24 | State Management | Update a task and navigate to another module. | Updated task information remains consistent across views. |
| TC-25 | State Management | Perform undo and redo operations. | Previous and restored task states are displayed. |
| TC-26 | Persistence | Refresh the application. | Persisted application data is restored. |
| TC-27 | Data Table | Change table page size. | Selected number of records is displayed per page. |
| TC-28 | Data Table | Sort task records. | Records are displayed in the selected sort order. |
| TC-29 | Data Table | Navigate between table pages. | Correct records are displayed for each page. |
| TC-30 | Data Table | Use generated sample records. | Large sample dataset is displayed and can be searched and paginated. |

## 3. Additional Validation Scenarios

| Test ID | Scenario | Expected Result |
|---|---|---|
| TC-31 | Submit an empty task form. | Required field validation is applied where configured. |
| TC-32 | Close a task form after making unsaved changes. | Unsaved change warning is displayed. |
| TC-33 | Edit a task that has changed since editing began. | Conflict detection provides recovery options. |
| TC-34 | Attempt to move a task with incomplete dependencies. | Invalid movement is prevented. |
| TC-35 | Clear or change task filters. | Task list updates according to the selected filters. |

## 4. Testing Limitations

- Testing is currently based on manual functional verification.
- Automated unit and integration test suites are not included.
- Authentication is a frontend demonstration and is not connected to a secure authentication server.
- Collaboration and team presence are simulated.
- Backend API and network failure scenarios are not covered because an external backend is not integrated.

## 5. Conclusion

The test cases cover the major functional modules of TaskFlow, including authentication, project management, task management, Kanban workflows, calendar scheduling, dashboard analytics, notifications, activity tracking and application state persistence.

These test cases provide a structured basis for validating the application's user workflows and identifying issues before deployment.
