# Project structure

## Today

```
tasksync/
├── client/                  React app (what the user sees)
│   ├── index.html           The single page React loads into
│   └── src/
│       ├── main.jsx         Starts React
│       ├── App.jsx          Decides which page to show for each URL
│       ├── api.js           One Axios client; adds the token to every request
│       ├── tasks.js         Small task helpers: statuses, dates, overdue check
│       ├── index.css        Tailwind and theme colors
│       ├── pages/           One file for each page
│       │   ├── AuthPage.jsx       Login and register
│       │   ├── HomePage.jsx       Opens your last workspace
│       │   ├── OverviewPage.jsx   Totals, progress and due soon
│       │   ├── BoardPage.jsx      Kanban board
│       │   ├── MembersPage.jsx    Member list
│       │   └── NotFoundPage.jsx   404
│       └── components/      Pieces used by the pages
│           ├── AppLayout.jsx      The frame around every signed-in page
│           ├── Sidebar.jsx        Workspace choice and page links
│           ├── ProfileMenu.jsx    Your name, email and log out
│           ├── WorkspaceForm.jsx  Create a workspace
│           ├── Button, Input, Card, Badge, Modal, Avatar, EmptyState, Skeleton
│           └── TaskCard, TaskForm
├── server/                  Express API (rules and data)
│   ├── server.js            Sets up Express, routes, errors and the database
│   ├── middleware/auth.js   Checks the login token
│   ├── models/              The shape of data: User, Workspace, Task
│   └── routes/              The endpoints: auth, workspaces, tasks
└── docs/                    API and structure documents
```

## Page URLs

| URL | Page |
| --- | --- |
| `/login`, `/register` | Sign in or create an account |
| `/` | Opens the last workspace you used |
| `/w/:workspaceId/overview` | Overview |
| `/w/:workspaceId/board` | Board |
| `/w/:workspaceId/members` | Members |

## How one request travels

Moving a task to Doing goes through these files:

1. `BoardPage.jsx` calls `api.patch('/tasks/:id', { status: 'Doing' })`.
2. `api.js` adds the login token to the request.
3. `server.js` sends `/api/tasks` requests to `routes/tasks.js`.
4. `middleware/auth.js` checks the token and sets `req.userId`.
5. `routes/tasks.js` checks that the user belongs to the task's workspace.
6. `models/Task.js` checks that the status is allowed, and MongoDB saves it.
7. The answer returns to `BoardPage.jsx`, which reloads the tasks.

## Where new files will go

Folders are added only when they are first needed.

| Folder | Holds | Added on |
| --- | --- | --- |
| `server/tests/` | Automated tests | Day 5 |
| `server/services/` | Shared logic such as activity logging and AI | Day 8 |
| `server/scripts/` | One-time scripts such as sample data | Day 19 |
