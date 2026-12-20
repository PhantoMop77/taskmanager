# Requirements

## What the app does
Teams lose track of who is doing what. This app lets managers create projects, add tasks and assign them to people. Team members update the status of their own tasks, and everyone gets a dashboard that shows progress for the data they are allowed to see.

## Users
- **Administrator** – manages all users and roles, can see and edit everything.
- **Manager** – creates and manages their own projects and tasks, assigns work to users.
- **Team Member** – sees tasks assigned to them and updates their status.

## Functional requirements
- FR1: Users can register (as Team Member) and log in.
- FR2: Admin can change a user's name/role and delete users.
- FR3: Admin/Manager can create, edit and delete projects (managers only their own).
- FR4: Admin/Manager can create, edit, delete tasks inside a project and assign them to a user.
- FR5: Team Member can change the status of tasks assigned to them.
- FR6: Dashboard shows total projects and open / in-progress / completed task counts based on role.
- FR7: Projects and tasks can be searched, filtered, sorted and paginated.
- FR8: Forms are validated on the client and on the server.
- FR9: Every data screen shows loading, empty, success and error states.

## Non-functional requirements
- Passwords are hashed (bcrypt); login uses JWT with expiry.
- Secrets live in environment variables, never in source code.
- Works on desktop, tablet and mobile screens.
- Clear error messages and correct HTTP status codes.
- Code is organised in small files and documented in the README.

## Who can do what
| Action | Admin | Manager | Member |
|---|---|---|---|
| Manage users and roles | Yes | No | No |
| View projects | All | Own | Projects where they have a task |
| Create / edit / delete projects | Yes | Own only | No |
| Create / edit / delete / assign tasks | Yes | In own projects | No |
| Update task status | Yes | In own projects | Only tasks assigned to them |
| Dashboard | Everything | Own projects | Own tasks |

Self-registration always creates a **member**. Only an admin can promote someone to manager or admin.
