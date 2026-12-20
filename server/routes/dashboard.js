const router = require('express').Router();
const pool = require('../db');
const { auth, wrap } = require('../middleware/auth');

router.use(auth);

router.get('/stats', wrap(async (req, res) => {
  const u = req.user;
  const params = [];
  let projectSql;
  let taskWhere = 'TRUE';

  if (u.role === 'admin') {
    projectSql = 'SELECT COUNT(*)::int AS c FROM projects';
  } else if (u.role === 'manager') {
    params.push(u.id);
    projectSql = 'SELECT COUNT(*)::int AS c FROM projects WHERE owner_id = $1';
    taskWhere = 'p.owner_id = $1';
  } else {
    params.push(u.id);
    projectSql = 'SELECT COUNT(DISTINCT project_id)::int AS c FROM tasks WHERE assignee_id = $1';
    taskWhere = 't.assignee_id = $1';
  }

  const projects = await pool.query(projectSql, params);
  const counts = await pool.query(
    `SELECT t.status, COUNT(*)::int AS c FROM tasks t JOIN projects p ON p.id = t.project_id
     WHERE ${taskWhere} GROUP BY t.status`, params);
  const recent = await pool.query(
    `SELECT t.id, t.title, t.status, t.priority, t.due_date, p.name AS project_name
     FROM tasks t JOIN projects p ON p.id = t.project_id
     WHERE ${taskWhere} ORDER BY t.created_at DESC LIMIT 5`, params);

  const by = Object.fromEntries(counts.rows.map((r) => [r.status, r.c]));
  const open = by.open || 0, in_progress = by.in_progress || 0, completed = by.completed || 0;
  res.json({
    projects: projects.rows[0].c,
    open, in_progress, completed,
    total_tasks: open + in_progress + completed,
    recent: recent.rows,
  });
}));

module.exports = router;
