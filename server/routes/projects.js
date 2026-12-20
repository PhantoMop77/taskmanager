const router = require('express').Router();
const pool = require('../db');
const { auth, allow, wrap, checkId } = require('../middleware/auth');

router.use(auth);
router.param('id', checkId);

const STATUSES = ['active', 'on_hold', 'completed'];
const SORTS = { newest: 'p.created_at DESC', oldest: 'p.created_at ASC', name: 'p.name ASC' };

function scope(user, params) {
  if (user.role === 'admin') return 'TRUE';
  params.push(user.id);
  if (user.role === 'manager') return `p.owner_id = $${params.length}`;
  return `p.id IN (SELECT project_id FROM tasks WHERE assignee_id = $${params.length})`;
}

const canManage = (user, p) => user.role === 'admin' || (user.role === 'manager' && p.owner_id === user.id);

async function loadProject(id) {
  const { rows } = await pool.query(
    'SELECT p.*, u.name AS owner_name FROM projects p JOIN users u ON u.id = p.owner_id WHERE p.id = $1',
    [id]
  );
  return rows[0];
}

function validate(b) {
  const errors = {};
  if (typeof b.name !== 'string' || b.name.trim().length < 2) errors.name = 'Name must be at least 2 characters';
  else if (b.name.trim().length > 150) errors.name = 'Name is too long';
  if (b.status !== undefined && !STATUSES.includes(b.status)) errors.status = 'Invalid status';
  return errors;
}

router.get('/', wrap(async (req, res) => {
  const params = [];
  const where = [scope(req.user, params)];
  const { search, status } = req.query;

  if (search) {
    params.push(`%${search}%`);
    where.push(`(p.name ILIKE $${params.length} OR p.description ILIKE $${params.length})`);
  }
  if (status) {
    if (!STATUSES.includes(status)) return res.status(400).json({ error: 'Invalid status filter' });
    params.push(status);
    where.push(`p.status = $${params.length}`);
  }

  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 100);
  const order = SORTS[req.query.sort] || SORTS.newest;
  const w = where.join(' AND ');

  const total = await pool.query(`SELECT COUNT(*)::int AS c FROM projects p WHERE ${w}`, params);
  const { rows } = await pool.query(
    `SELECT p.*, u.name AS owner_name,
            (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id)::int AS task_count
     FROM projects p JOIN users u ON u.id = p.owner_id
     WHERE ${w} ORDER BY ${order} LIMIT ${limit} OFFSET ${(page - 1) * limit}`,
    params
  );
  res.json({ data: rows, total: total.rows[0].c, page, limit });
}));

router.post('/', allow('admin', 'manager'), wrap(async (req, res) => {
  const errors = validate(req.body);
  if (Object.keys(errors).length) return res.status(400).json({ error: 'Validation failed', errors });

  const { rows } = await pool.query(
    'INSERT INTO projects (name, description, status, owner_id) VALUES ($1, $2, $3, $4) RETURNING *',
    [req.body.name.trim(), req.body.description || null, req.body.status || 'active', req.user.id]
  );
  res.status(201).json({ project: rows[0] });
}));

router.get('/:id', wrap(async (req, res) => {
  const project = await loadProject(req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  let allowed = canManage(req.user, project);
  if (!allowed && req.user.role === 'member') {
    const t = await pool.query('SELECT 1 FROM tasks WHERE project_id = $1 AND assignee_id = $2 LIMIT 1', [project.id, req.user.id]);
    allowed = t.rows.length > 0;
  }
  if (!allowed) return res.status(403).json({ error: 'You are not allowed to view this project' });
  res.json({ project });
}));

router.put('/:id', allow('admin', 'manager'), wrap(async (req, res) => {
  const project = await loadProject(req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });
  if (!canManage(req.user, project)) return res.status(403).json({ error: 'You can only edit your own projects' });

  const errors = validate(req.body);
  if (Object.keys(errors).length) return res.status(400).json({ error: 'Validation failed', errors });

  const { rows } = await pool.query(
    'UPDATE projects SET name = $1, description = $2, status = $3 WHERE id = $4 RETURNING *',
    [req.body.name.trim(), req.body.description || null, req.body.status || project.status, project.id]
  );
  res.json({ project: rows[0] });
}));

router.delete('/:id', allow('admin', 'manager'), wrap(async (req, res) => {
  const project = await loadProject(req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });
  if (!canManage(req.user, project)) return res.status(403).json({ error: 'You can only delete your own projects' });
  await pool.query('DELETE FROM projects WHERE id = $1', [project.id]);
  res.json({ message: 'Project deleted' });
}));

module.exports = router;
