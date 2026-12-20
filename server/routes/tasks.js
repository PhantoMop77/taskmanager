const router = require('express').Router();
const pool = require('../db');
const { auth, allow, wrap, checkId } = require('../middleware/auth');

router.use(auth);
router.param('id', checkId);

const STATUSES = ['open', 'in_progress', 'completed'];
const PRIORITIES = ['low', 'medium', 'high'];
const SORTS = {
  newest: 't.created_at DESC',
  oldest: 't.created_at ASC',
  due: 't.due_date ASC NULLS LAST',
  priority: "CASE t.priority WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END, t.created_at DESC",
  title: 't.title ASC',
  status: 't.status ASC, t.created_at DESC',
};

const FROM = `FROM tasks t
  JOIN projects p ON p.id = t.project_id
  LEFT JOIN users a ON a.id = t.assignee_id`;
const COLS = `t.*, p.name AS project_name, p.owner_id AS project_owner_id, a.name AS assignee_name`;

function scope(user, params) {
  if (user.role === 'admin') return 'TRUE';
  params.push(user.id);
  return user.role === 'manager' ? `p.owner_id = $${params.length}` : `t.assignee_id = $${params.length}`;
}

const canManage = (user, task) =>
  user.role === 'admin' || (user.role === 'manager' && task.project_owner_id === user.id);

async function loadTask(id) {
  const { rows } = await pool.query(`SELECT ${COLS} ${FROM} WHERE t.id = $1`, [id]);
  return rows[0];
}

function validate(b) {
  const errors = {};
  if (typeof b.title !== 'string' || b.title.trim().length < 3) errors.title = 'Title must be at least 3 characters';
  else if (b.title.trim().length > 200) errors.title = 'Title is too long';
  if (b.status !== undefined && !STATUSES.includes(b.status)) errors.status = 'Invalid status';
  if (b.priority !== undefined && !PRIORITIES.includes(b.priority)) errors.priority = 'Invalid priority';
  if (b.due_date && !/^\d{4}-\d{2}-\d{2}$/.test(b.due_date)) errors.due_date = 'Date must look like YYYY-MM-DD';
  return errors;
}

async function assigneeExists(id) {
  if (!id) return true;
  const { rows } = await pool.query('SELECT 1 FROM users WHERE id = $1', [id]);
  return rows.length > 0;
}

router.get('/', wrap(async (req, res) => {
  const params = [];
  const where = [scope(req.user, params)];
  const { search, status, priority, project_id } = req.query;

  if (search) {
    params.push(`%${search}%`);
    where.push(`(t.title ILIKE $${params.length} OR t.description ILIKE $${params.length})`);
  }
  if (status) {
    if (!STATUSES.includes(status)) return res.status(400).json({ error: 'Invalid status filter' });
    params.push(status);
    where.push(`t.status = $${params.length}`);
  }
  if (priority) {
    if (!PRIORITIES.includes(priority)) return res.status(400).json({ error: 'Invalid priority filter' });
    params.push(priority);
    where.push(`t.priority = $${params.length}`);
  }
  if (project_id) {
    if (!/^\d+$/.test(project_id)) return res.status(400).json({ error: 'Invalid project_id' });
    params.push(Number(project_id));
    where.push(`t.project_id = $${params.length}`);
  }

  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 100);
  const order = SORTS[req.query.sort] || SORTS.newest;
  const w = where.join(' AND ');

  const total = await pool.query(`SELECT COUNT(*)::int AS c ${FROM} WHERE ${w}`, params);
  const { rows } = await pool.query(
    `SELECT ${COLS} ${FROM} WHERE ${w} ORDER BY ${order} LIMIT ${limit} OFFSET ${(page - 1) * limit}`,
    params
  );
  res.json({ data: rows, total: total.rows[0].c, page, limit });
}));

router.post('/', allow('admin', 'manager'), wrap(async (req, res) => {
  const b = req.body;
  const errors = validate(b);
  if (!/^\d+$/.test(String(b.project_id || ''))) errors.project_id = 'Choose a project';
  if (Object.keys(errors).length) return res.status(400).json({ error: 'Validation failed', errors });

  const { rows: pr } = await pool.query('SELECT * FROM projects WHERE id = $1', [Number(b.project_id)]);
  if (!pr.length) return res.status(404).json({ error: 'Project not found' });
  if (!canManage(req.user, { project_owner_id: pr[0].owner_id })) {
    return res.status(403).json({ error: 'You can only add tasks to your own projects' });
  }
  if (!(await assigneeExists(b.assignee_id))) {
    return res.status(400).json({ error: 'Validation failed', errors: { assignee_id: 'Assignee not found' } });
  }

  const { rows } = await pool.query(
    `INSERT INTO tasks (title, description, status, priority, due_date, project_id, assignee_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
    [b.title.trim(), b.description || null, b.status || 'open', b.priority || 'medium',
     b.due_date || null, pr[0].id, b.assignee_id || null]
  );
  res.status(201).json({ task: await loadTask(rows[0].id) });
}));

router.get('/:id', wrap(async (req, res) => {
  const task = await loadTask(req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  if (!canManage(req.user, task) && task.assignee_id !== req.user.id) {
    return res.status(403).json({ error: 'You are not allowed to view this task' });
  }
  res.json({ task });
}));

router.put('/:id', allow('admin', 'manager'), wrap(async (req, res) => {
  const task = await loadTask(req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  if (!canManage(req.user, task)) return res.status(403).json({ error: 'You can only edit tasks in your own projects' });

  const b = req.body;
  const errors = validate(b);
  if (Object.keys(errors).length) return res.status(400).json({ error: 'Validation failed', errors });
  if (!(await assigneeExists(b.assignee_id))) {
    return res.status(400).json({ error: 'Validation failed', errors: { assignee_id: 'Assignee not found' } });
  }

  await pool.query(
    `UPDATE tasks SET title = $1, description = $2, status = $3, priority = $4, due_date = $5, assignee_id = $6
     WHERE id = $7`,
    [b.title.trim(), b.description || null, b.status || task.status, b.priority || task.priority,
     b.due_date || null, b.assignee_id || null, task.id]
  );
  res.json({ task: await loadTask(task.id) });
}));

router.patch('/:id/status', wrap(async (req, res) => {
  if (!STATUSES.includes(req.body.status)) {
    return res.status(400).json({ error: 'Validation failed', errors: { status: 'Invalid status' } });
  }
  const task = await loadTask(req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  if (!canManage(req.user, task) && task.assignee_id !== req.user.id) {
    return res.status(403).json({ error: 'You can only update tasks assigned to you' });
  }
  await pool.query('UPDATE tasks SET status = $1 WHERE id = $2', [req.body.status, task.id]);
  res.json({ task: await loadTask(task.id) });
}));

router.delete('/:id', allow('admin', 'manager'), wrap(async (req, res) => {
  const task = await loadTask(req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  if (!canManage(req.user, task)) return res.status(403).json({ error: 'You can only delete tasks in your own projects' });
  await pool.query('DELETE FROM tasks WHERE id = $1', [task.id]);
  res.json({ message: 'Task deleted' });
}));

module.exports = router;
