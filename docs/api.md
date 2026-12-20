# API documentation

Base URL: `http://localhost:5001/api`. Protected routes need the header `Authorization: Bearer <token>`.
Errors look like `{ "error": "message", "errors": { "field": "message" } }`.

| Method | Route | Who | Description |
|---|---|---|---|
| POST | /auth/register | public | Create a member account, returns token |
| POST | /auth/login | public | Log in, returns token |
| GET | /auth/me | logged in | Current user |
| GET | /users | admin, manager | List users |
| GET | /users/:id | admin | One user |
| PUT | /users/:id | admin | Change name / role |
| DELETE | /users/:id | admin | Delete user (409 if they own projects) |
| GET | /projects | logged in | List (query: search, status, sort, page, limit) – scoped by role |
| POST | /projects | admin, manager | Create project |
| GET | /projects/:id | allowed users | Project details |
| PUT | /projects/:id | admin, owner | Update project |
| DELETE | /projects/:id | admin, owner | Delete project and its tasks |
| GET | /tasks | logged in | List (query: search, status, priority, project_id, sort, page, limit) – scoped by role |
| POST | /tasks | admin, project owner | Create task |
| GET | /tasks/:id | allowed users | Task details |
| PUT | /tasks/:id | admin, project owner | Update task |
| PATCH | /tasks/:id/status | admin, owner, assignee | Change only the status |
| DELETE | /tasks/:id | admin, project owner | Delete task |
| GET | /dashboard/stats | logged in | Counts + recent tasks, scoped by role |

Status codes used: 200, 201, 400 (bad input), 401 (no/invalid token), 403 (not allowed), 404 (not found), 409 (duplicate / in use), 500 (server error).

Sort values – projects: `newest`, `oldest`, `name`. Tasks: `newest`, `oldest`, `due`, `priority`, `title`, `status`.
