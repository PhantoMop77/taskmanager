# Task & Team Collaboration Manager

A full-stack web app where managers create projects, assign tasks and track progress, and team members update their own work. Built for the DevTech IT Solution Full Stack Development Intern assessment.

## Links
- GitHub: https://github.com/PhantoMop77/taskmanager
- Explanation video: https://drive.google.com/drive/folders/1VLhKxYY9pZckVv2m_HoQeLodhi9Oon15?usp=share_link
- Live app: not deployed, run it locally with the steps below

## Tech stack
- Frontend: React 18 (Vite), React Router, plain CSS
- Backend: Node.js, Express
- Database: PostgreSQL (pg)
- Auth: JWT and bcryptjs
- Tests: Jest and Supertest

## Features
- Register and login, protected routes, role-based access (Admin, Manager, Team Member)
- Dashboard with project count and open, in-progress and completed task counts
- Projects: list, details, create, edit, delete
- Tasks: list, create, edit, delete, assign, change status
- Search, filter, sort and pagination on projects and tasks
- Client and server validation, loading, empty, success and error states
- Responsive layout for desktop, tablet and mobile
- Admin user management (change role, delete)

## Folder structure
```
client/    React app (pages, components)
server/    Express API (routes, middleware, tests, seed script)
database/  schema.sql
docs/      requirements, wireframes, ER diagram, API docs, test cases, screenshots
```

## Setup
You need Node.js 18+ and PostgreSQL.

1. Create the database
   ```bash
   createdb taskmanager
   ```
2. Backend
   ```bash
   cd server
   npm install
   cp .env.example .env
   npm run seed
   npm run dev
   ```
   Edit `.env` first: set `DATABASE_URL` for your machine and `JWT_SECRET` to your own long text. The API runs on http://localhost:5001.
3. Frontend (new terminal)
   ```bash
   cd client
   npm install
   cp .env.example .env
   npm run dev
   ```
   Open http://localhost:5173.

## Environment variables
`server/.env`
| Name | Meaning |
|---|---|
| PORT | API port (default 5001) |
| DATABASE_URL | PostgreSQL connection string |
| DB_SSL | `true` for hosted databases like Neon |
| JWT_SECRET | Long random string used to sign tokens |
| JWT_EXPIRES_IN | Token lifetime, e.g. `1d` |
| CLIENT_URL | Frontend URL allowed by CORS |
| SEED_PASSWORD | Password for the demo accounts |

`client/.env`
| Name | Meaning |
|---|---|
| VITE_API_URL | API base URL, e.g. `http://localhost:5001/api` |

## Demo accounts (created by `npm run seed`, demo data only)
Password for all: `1234`
| Name | Email | Role |
|---|---|---|
| Admin | admin@demo.com | Admin |
| DevTech Manager | manager@demo.com | Manager |
| Mihir | manager2@demo.com | Manager |
| Daksh Shah | member@demo.com | Team Member |
| Harsh | member2@demo.com | Team Member |
| Subhu | member3@demo.com | Team Member |

Self-registration always creates a Team Member. Only an admin can change roles.

## Demo walkthrough
1. Log in as `manager@demo.com`, open Projects, create a project.
2. Open the project, click Add task, assign it to Daksh Shah.
3. Log out, log in as `member@demo.com`, open My tasks, set the task to In progress.
4. Log back in as the manager and check the dashboard counts.
5. Log in as `admin@demo.com` and open Users to change a role.

## API
All routes are listed in [docs/api.md](docs/api.md). Permissions are enforced on the server, not just hidden in the UI.

## Database
Tables: `users`, `projects`, `tasks`. A user owns many projects, a project has many tasks, and a user can be assigned many tasks. The ER diagram is in [docs/wireframes.md](docs/wireframes.md) and the SQL is in `database/schema.sql`.
Deleting a project deletes its tasks (CASCADE), deleting a user unassigns their tasks (SET NULL), and a user who owns projects cannot be deleted (RESTRICT).

## Security
- Passwords hashed with bcrypt, JWT with expiry
- Role and ownership checks in middleware and route handlers
- Parameterised SQL queries and whitelisted sort options
- Server-side validation and generic 500 errors with no stack traces
- Secrets in `.env`, which is git-ignored

## Testing
```bash
cd server
npm run seed
npm test
```
18 automated API tests pass. Manual test cases and results are in [docs/test-cases.md](docs/test-cases.md).

## Screenshots
![Login](docs/screenshots/login.png)
![Dashboard](docs/screenshots/dashboard.png)
![Projects](docs/screenshots/projects.png)
![Project details](docs/screenshots/project-details.png)
![Tasks](docs/screenshots/tasks.png)
![Task form](docs/screenshots/task-form.png)
![Users](docs/screenshots/users.png)
![Mobile view](docs/screenshots/mobile.png)
![Test results](docs/screenshots/tests.png)

## Known limitations
- The role is stored inside the JWT, so a role change applies after the user logs in again
- No password reset or email verification
- No refresh tokens, and the token is kept in localStorage
- No comments, file attachments or real-time updates
- A task has one assignee and there is no project member list
- Not deployed, local setup only

## Third-party libraries
React, React Router, Vite, Express, pg, bcryptjs, jsonwebtoken, cors, dotenv, Jest and Supertest. All are open source and listed in the `package.json` files. No external datasets or assets were used.

## AI assistance disclosure
I used an AI assistant (Claude) to help plan the project and generate the initial code. I set up PostgreSQL and the environment myself, ran and tested the app, customised the demo data, and reviewed the code so I can explain how it works.