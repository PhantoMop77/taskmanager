require('dotenv').config();
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const pool = require('./db');

async function run() {
  await pool.query('DROP TABLE IF EXISTS tasks, projects, users CASCADE');
  await pool.query(fs.readFileSync(path.join(__dirname, '../database/schema.sql'), 'utf8'));

  const hash = await bcrypt.hash(process.env.SEED_PASSWORD || '1234', 10);
  const people = [
    ['Admin', 'admin@demo.com', 'admin'],
    ['DevTech Manager', 'manager@demo.com', 'manager'],
    ['Mihir', 'manager2@demo.com', 'manager'],
    ['Daksh Shah', 'member@demo.com', 'member'],
    ['Harsh', 'member2@demo.com', 'member'],
    ['Subhu', 'member3@demo.com', 'member'],
  ];
  const id = {};
  for (const [name, email, role] of people) {
    const { rows } = await pool.query(
      'INSERT INTO users (name, email, password_hash, role) VALUES ($1,$2,$3,$4) RETURNING id',
      [name, email, hash, role]
    );
    id[email] = rows[0].id;
  }

  const projects = [
    ['Website Redesign', 'Refresh the company website', 'active', 'manager@demo.com'],
    ['Mobile App Launch', 'Ship version 1 of the mobile app', 'active', 'manager@demo.com'],
    ['Internal Tools', 'Small tools for the support team', 'on_hold', 'manager2@demo.com'],
  ];
  const pid = [];
  for (const [name, desc, status, owner] of projects) {
    const { rows } = await pool.query(
      'INSERT INTO projects (name, description, status, owner_id) VALUES ($1,$2,$3,$4) RETURNING id',
      [name, desc, status, id[owner]]
    );
    pid.push(rows[0].id);
  }

  const tasks = [
    ['DevTech task manager', 'Build and document the task manager app', 'in_progress', 'high', 5, 0, 'member@demo.com'],
    ['DevTech onboarding', 'Onboarding checklist for new interns', 'completed', 'medium', -6, 0, 'member3@demo.com'],
    ['DevTech task 2', 'Review the project requirements', 'open', 'medium', 9, 0, 'member2@demo.com'],
    ['DevTech task 3', 'Fix layout issues on small screens', 'in_progress', 'high', -1, 1, 'member2@demo.com'],
    ['DevTech task 4', 'Prepare the demo data', 'completed', 'low', -12, 1, 'member@demo.com'],
    ['DevTech task 5', 'Write the API test cases', 'open', 'high', 3, 1, 'member3@demo.com'],
    ['DevTech task 6', 'Collect feedback from the team', 'open', 'low', 18, 2, 'member@demo.com'],
    ['DevTech task 7', 'Plan the next sprint', 'in_progress', 'medium', 12, 2, 'member3@demo.com'],
  ];
  for (const [title, desc, status, priority, days, p, who] of tasks) {
    await pool.query(
      `INSERT INTO tasks (title, description, status, priority, due_date, project_id, assignee_id)
       VALUES ($1,$2,$3,$4, CURRENT_DATE + $5::int, $6, $7)`,
      [title, desc, status, priority, days, pid[p], who ? id[who] : null]
    );
  }
  console.log('Database reset and seeded. Demo password:', process.env.SEED_PASSWORD || '1234');
}

run()
  .catch((e) => { console.error('Seed failed:', e.message); process.exitCode = 1; })
  .finally(() => pool.end());