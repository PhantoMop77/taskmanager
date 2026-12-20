# Test cases

Automated tests (T1 to T16): `cd server && npm run seed && npm test`. 18 tests pass, see `docs/screenshots/tests.png`.
Manual tests (T17 to T20) were run in the browser against the local app.

| ID | Scenario | Steps | Expected | Actual / Result |
|---|---|---|---|---|
| T1 | Login success | POST /auth/login with manager@demo.com | 200 + token | 200, token returned. Pass |
| T2 | Login wrong password | POST /auth/login wrong password | 401 | 401 returned. Pass |
| T3 | Register invalid input | POST /auth/register short password, bad email | 400 with field errors | 400 with field errors. Pass |
| T4 | Register duplicate email | Register admin@demo.com | 409 | 409 returned. Pass |
| T5 | Register new user | Register new email | 201, role = member | 201, role is member. Pass |
| T6 | No token | GET /tasks without header | 401 | 401 returned. Pass |
| T7 | Member creates project | Member POST /projects | 403 | 403 returned. Pass |
| T8 | Manager creates project | Manager POST /projects | 201 | 201, project created. Pass |
| T9 | Create task and assign | Manager POST /tasks with assignee | 201, assignee set | 201, assignee set. Pass |
| T10 | Invalid task | POST /tasks with 1-char title | 400 | 400 returned. Pass |
| T11 | Missing record | GET /tasks/999999 | 404 | 404 returned. Pass |
| T12 | Member updates own task status | PATCH /tasks/:id/status as assignee | 200 | 200, status updated. Pass |
| T13 | Member updates someone else's task | PATCH as another member | 403 | 403 returned. Pass |
| T14 | Manager edits other manager's project | manager2 PUT /projects/:id of manager | 403 | 403 returned. Pass |
| T15 | Dashboard | Manager GET /dashboard/stats | 200 with counts | 200 with counts. Pass |
| T16 | Non-numeric id | GET /tasks/abc | 400 | 400 returned. Pass |
| T17 | UI: login form validation | Submit empty login form | Inline errors, no request | Inline errors shown, no request sent. Pass |
| T18 | UI: end-to-end | Manager creates project + task, member sets In progress, manager checks dashboard | Counts update | Dashboard counts updated. Pass |
| T19 | UI: responsive | Resize to 375px | Sidebar collapses, no horizontal page scroll | Sidebar collapsed into menu button, no horizontal scroll. Pass |
| T20 | API failure | Stop the server, use the UI | Error message with retry | Error message with Try again button shown. Pass |