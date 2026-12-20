import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const link = ({ isActive }) => (isActive ? 'nav-link active' : 'nav-link');

  return (
    <div className="shell">
      <header className="topbar">
        <button className="menu-btn" onClick={() => setOpen(!open)} aria-label="Toggle menu">☰</button>
        <strong>Task Manager</strong>
      </header>

      <aside className={open ? 'sidebar open' : 'sidebar'} onClick={() => setOpen(false)}>
        <div className="brand">Task Manager</div>
        <nav>
          <NavLink to="/" end className={link}>Dashboard</NavLink>
          <NavLink to="/projects" className={link}>Projects</NavLink>
          <NavLink to="/tasks" className={link}>{user.role === 'member' ? 'My tasks' : 'Tasks'}</NavLink>
          {user.role === 'admin' && <NavLink to="/users" className={link}>Users</NavLink>}
        </nav>
        <div className="me">
          <div>{user.name}</div>
          <small className="muted">{user.role}</small>
          <button className="btn small" onClick={handleLogout}>Log out</button>
        </div>
      </aside>

      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
