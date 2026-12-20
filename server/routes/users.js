const router = require('express').Router();
const pool = require('../db');
const { auth, allow, wrap, checkId } = require('../middleware/auth');

router.use(auth);
router.param('id', checkId);

const ROLES = ['admin', 'manager', 'member'];

router.get('/', allow('admin', 'manager'), wrap(async (req, res) => {
  const { rows } = await pool.query('SELECT id, name, email, role, created_at FROM users ORDER BY name');
  res.json({ data: rows });
}));

router.get('/:id', allow('admin'), wrap(async (req, res) => {
  const { rows } = await pool.query('SELECT id, name, email, role, created_at FROM users WHERE id = $1', [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: 'User not found' });
  res.json({ user: rows[0] });
}));

router.put('/:id', allow('admin'), wrap(async (req, res) => {
  const id = Number(req.params.id);
  const { rows: found } = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
  if (!found.length) return res.status(404).json({ error: 'User not found' });

  const name = req.body.name === undefined ? found[0].name : String(req.body.name).trim();
  const role = req.body.role === undefined ? found[0].role : req.body.role;
  const errors = {};
  if (name.length < 2) errors.name = 'Name must be at least 2 characters';
  if (!ROLES.includes(role)) errors.role = 'Role must be admin, manager or member';
  if (Object.keys(errors).length) return res.status(400).json({ error: 'Validation failed', errors });
  if (id === req.user.id && role !== 'admin') {
    return res.status(400).json({ error: 'You cannot remove your own admin role' });
  }

  const { rows } = await pool.query(
    'UPDATE users SET name = $1, role = $2 WHERE id = $3 RETURNING id, name, email, role, created_at',
    [name, role, id]
  );
  res.json({ user: rows[0] });
}));

router.delete('/:id', allow('admin'), wrap(async (req, res) => {
  const id = Number(req.params.id);
  if (id === req.user.id) return res.status(400).json({ error: 'You cannot delete your own account' });
  try {
    const { rowCount } = await pool.query('DELETE FROM users WHERE id = $1', [id]);
    if (!rowCount) return res.status(404).json({ error: 'User not found' });
    res.json({ message: 'User deleted' });
  } catch (err) {
    if (err.code === '23503') {
      return res.status(409).json({ error: 'This user owns projects. Delete or reassign them first' });
    }
    throw err;
  }
}));

module.exports = router;
