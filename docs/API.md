# TaskSync API

Base URL: `http://localhost:5000/api`

- Send request bodies as JSON.
- Routes marked **Token** need the header `Authorization: Bearer <jwt>`. A token lasts 7 days.
- Errors return a `message`, for example `{ "message": "Workspace not found" }`. General errors also include `"success": false`.
- If you are not a member of a workspace, its routes and tasks return **404**, so outsiders cannot tell that it exists.

## Endpoints

| Method and path | Access | Purpose |
| --- | --- | --- |
| `GET /health` | Public | Check that the API is running |
| `POST /auth/register` | Public | Create an account |
| `POST /auth/login` | Public | Log in |
| `GET /auth/me` | Token | Get the current user |
| `GET /workspaces` | Token | List my workspaces |
| `POST /workspaces` | Token | Create a workspace |
| `GET /workspaces/:id` | Member | Get one workspace |
| `PATCH /workspaces/:id` | Owner | Rename a workspace |
| `POST /workspaces/:id/members` | Owner | Add a registered user by email |
| `DELETE /workspaces/:id/members/:userId` | Owner | Remove a member |
| `GET /tasks?workspace=:id` | Member | List tasks in a workspace |
| `POST /tasks` | Member | Create a task |
| `GET /tasks/:id` | Member | Get one task |
| `PATCH /tasks/:id` | Member | Update a task |
| `DELETE /tasks/:id` | Creator or owner | Delete a task |

## Authentication

### POST /auth/register

    { "name": "Test User", "email": "user@example.com", "password": "your-password" }

**201**

    { "token": "<jwt>", "user": { "id": "<id>", "name": "Test User", "email": "user@example.com" } }

Errors: **400** missing field, invalid email, or password under 8 characters; **409** email already registered.

### POST /auth/login

    { "email": "user@example.com", "password": "your-password" }

**200** returns the same shape as register.

Errors: **400** missing field; **401** invalid email or password.

### GET /auth/me

**200**

    { "id": "<id>", "name": "Test User", "email": "user@example.com" }

Errors: **401** missing or invalid token; **404** user not found.

## Workspaces

### GET /workspaces

**200** returns a list. Each workspace includes its members.

    [
      {
        "_id": "<workspaceId>",
        "name": "My Team",
        "owner": "<userId>",
        "members": [{ "_id": "<userId>", "name": "Test User", "email": "user@example.com" }],
        "createdAt": "2026-12-29T08:00:00.000Z",
        "updatedAt": "2026-12-29T08:00:00.000Z"
      }
    ]

### POST /workspaces

    { "name": "My Team" }

**201** returns the workspace. The creator becomes the owner and first member. In this response, `members` is a list of user ids.

Errors: **400** name is required.

### GET /workspaces/:id

**200** returns one workspace with its members' names and emails.

Errors: **404** workspace not found, or you are not a member.

### PATCH /workspaces/:id

    { "name": "New name" }

**200** returns the updated workspace.

Errors: **400** name is required; **403** not the owner; **404** workspace not found.

### POST /workspaces/:id/members

    { "email": "member@example.com" }

**200** returns the updated workspace. The person must already have an account.

Errors: **403** not the owner; **404** user or workspace not found; **409** already a member.

### DELETE /workspaces/:id/members/:userId

**200**

    { "message": "Member removed" }

Tasks assigned to that person become unassigned.

Errors: **400** the owner cannot be removed; **403** not the owner; **404** member or workspace not found.

## Tasks

| Field | Rules |
| --- | --- |
| `title` | Required |
| `description` | Optional text |
| `assignee` | A member's user id, or `null` |
| `dueDate` | A date such as `2027-01-05`, or `null` |
| `priority` | `Low`, `Medium` or `High`. Default `Medium`. |
| `status` | `To Do`, `Doing` or `Done`. Default `To Do`. |

### GET /tasks?workspace=:id

**200** returns a list of tasks. `assignee` includes the person's name and email.

Errors: **404** workspace not found, or you are not a member.

### POST /tasks

    {
      "workspace": "<workspaceId>",
      "title": "Build login page",
      "assignee": "<userId>",
      "dueDate": "2027-01-05",
      "priority": "High"
    }

**201** returns the task.

    {
      "_id": "<taskId>",
      "title": "Build login page",
      "description": "",
      "workspace": "<workspaceId>",
      "assignee": "<userId>",
      "createdBy": "<userId>",
      "dueDate": "2027-01-05T00:00:00.000Z",
      "priority": "High",
      "status": "To Do",
      "createdAt": "2026-12-29T08:00:00.000Z",
      "updatedAt": "2026-12-29T08:00:00.000Z"
    }

Errors: **400** missing title, invalid value, or the assignee is not a member; **404** workspace not found.

### GET /tasks/:id

**200** returns the task. `assignee` and `createdBy` include the name and email.

Errors: **404** task not found, or you are not a member of its workspace.

### PATCH /tasks/:id

Send only the fields you want to change.

    { "status": "Doing" }

**200** returns the updated task.

Errors: **400** invalid value, or the assignee is not a member; **404** task not found.

### DELETE /tasks/:id

**200**

    { "message": "Task deleted" }

Errors: **403** not the creator or workspace owner; **404** task not found.

## General errors

Every **Token** route returns **401** with `"Please log in"` when the token is missing or invalid. An unknown route returns **404** with `"Route not found"`. An unexpected problem returns **500** with `"Something went wrong"`.
