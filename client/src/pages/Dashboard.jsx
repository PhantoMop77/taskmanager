import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import { Badge, EmptyState, ErrorBox, Loader, formatDate } from '../components/ui';

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  function load() {
    setError('');
    setData(null);
    api('/dashboard/stats').then(setData).catch((e) => setError(e.message));
  }
  useEffect(load, []);

  const scope = { admin: 'all projects and tasks', manager: 'your projects', member: 'tasks assigned to you' }[user.role];

  if (error) return <ErrorBox message={error} onRetry={load} />;
  if (!data) return <Loader />;

  return (
    <>
      <h1>Hello, {user.name.split(' ')[0]}</h1>
      <p className="muted">Showing {scope}.</p>

      <div className="stats">
        <div className="stat"><span>{data.projects}</span>Projects</div>
        <div className="stat s-open"><span>{data.open}</span>Open tasks</div>
        <div className="stat s-progress"><span>{data.in_progress}</span>In progress</div>
        <div className="stat s-done"><span>{data.completed}</span>Completed</div>
      </div>

      <h2>Recent tasks</h2>
      {data.recent.length === 0 ? (
        <EmptyState text="No tasks yet.">
          {user.role !== 'member' && <Link className="btn primary" to="/tasks/new">Create a task</Link>}
        </EmptyState>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Title</th><th>Project</th><th>Priority</th><th>Status</th><th>Due</th></tr></thead>
            <tbody>
              {data.recent.map((t) => (
                <tr key={t.id}>
                  <td>{t.title}</td>
                  <td>{t.project_name}</td>
                  <td><Badge value={t.priority} /></td>
                  <td><Badge value={t.status} /></td>
                  <td>{formatDate(t.due_date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
