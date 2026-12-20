# Sitemap, user flow, ER diagram and wireframes

## Sitemap
```mermaid
flowchart TD
  A[Login / Register] --> B[App layout - protected]
  B --> C[Dashboard]
  B --> D[Projects] --> E[Project details] --> F[Task form]
  B --> G[Tasks / My tasks] --> F
  B --> H[Users - admin only]
```

## User flow
```mermaid
flowchart LR
  A[Manager logs in] --> B[Dashboard] --> C[New project] --> D[Add task] --> E[Assign to member]
  E --> F[Member logs in] --> G[My tasks] --> H[Set status In progress] --> I[Dashboard counts update]
```

## ER diagram
```mermaid
erDiagram
  USERS ||--o{ PROJECTS : owns
  PROJECTS ||--o{ TASKS : contains
  USERS ||--o{ TASKS : "assigned to"
  USERS { int id PK
          string name
          string email UK
          string password_hash
          string role }
  PROJECTS { int id PK
             string name
             string description
             string status
             int owner_id FK }
  TASKS { int id PK
          string title
          string status
          string priority
          date due_date
          int project_id FK
          int assignee_id FK }
```

## Wireframes (desktop)

### Login
```
+--------------------------------+
|          Task Manager          |
|   +------------------------+   |
|   | Email    [___________] |   |
|   | Password [___________] |   |
|   | [        Log in      ] |   |
|   | No account? Register   |   |
|   +------------------------+   |
+--------------------------------+
```

### Dashboard
```
+---------+----------------------------------------+
| Sidebar | Dashboard                              |
| Dash    | [Projects][Open][In progress][Done]    |
| Project | Recent tasks                           |
| Tasks   | +------------------------------------+ |
| Users   | | title | project | status | due     | |
| Logout  | +------------------------------------+ |
+---------+----------------------------------------+
```

### Projects list
```
| Projects                         [+ New project] |
| [Search____] [Status v] [Sort v]                 |
| name | owner | status | tasks | created          |
| ...                                              |
| < 1 2 3 >                                        |
```

### Project details
```
| Project name  [status]       [Edit] [Delete]     |
| description / owner                              |
| Tasks                          [+ Add task]      |
| title | assignee | priority | status | due       |
```

### Task list
```
| Tasks                              [+ New task]  |
| [Search__] [Status v] [Priority v] [Sort v]      |
| title | project | assignee | priority | status   |
| < 1 2 3 >                                        |
```

### Task form
```
| Title       [______________]                     |
| Description [______________]                     |
| Project [v]  Assignee [v]                        |
| Priority [v] Status [v] Due date [____]          |
| [Save task] [Cancel]                             |
```

Mobile: sidebar collapses behind a menu button, tables scroll sideways, filters stack vertically.
