import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, qs } from '../api';
import { useAuth } from '../AuthContext';
import { useDebounce } from '../hooks';
import { useToast } from '../components/Toast';
import ProjectForm from '../components/ProjectForm';
import { Badge, EmptyState, ErrorBox, Loader, Pagination } from '../components/ui';

const LIMIT = 8;

export default function Projects() {
  const { user } = useAuth();
  const toast = useToast();
  const [f, setF] = useState({ search: '', status: '', sort: 'newest' });
  const [page, setPage] = useState(1);
  const [res, setRes] = useState({ data: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [tick, setTick] = useState(0);
  const search = useDebounce(f.search);

  const update = (e) => {
    setF({ ...f, [e.target.name]: e.target.value });
    setPage(1);
  };

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    api('/projects?' + qs({ search, status: f.status, sort: f.sort, page, limit: LIMIT }))
      .then((d) => !cancelled && setRes(d))
      .catch((e) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [search, f.status, f.sort, page, tick]);

  async function create(values) {
    await api('/projects', { method: 'POST', body: values });
    toast('Project created');
    setShowForm(false);
    setTick((t) => t + 1);
  }

  const canCreate = user.role !== 'member';

  return (
    <>
      <div className="page-head">
        <h1>Projects</h1>
        {canCreate && !showForm && <button className="btn primary" onClick={() => setShowForm(true)}>New project</button>}
      </div>

      {showForm && <ProjectForm label="Create project" onSubmit={create} onCancel={() => setShowForm(false)} />}

      <div className="filters">
        <input name="search" placeholder="Search projects" value={f.search} onChange={update} />
        <select name="status" value={f.status} onChange={update}>
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="on_hold">On hold</option>
          <option value="completed">Completed</option>
        </select>
        <select name="sort" value={f.sort} onChange={update}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="name">Name A–Z</option>
        </select>
      </div>

      {error ? <ErrorBox message={error} onRetry={() => setTick((t) => t + 1)} />
        : loading ? <Loader />
        : res.data.length === 0 ? (
          <EmptyState text={f.search || f.status ? 'No projects match your filters.' : 'No projects yet.'}>
            {canCreate && !showForm && !f.search && !f.status && (
              <button className="btn primary" onClick={() => setShowForm(true)}>Create your first project</button>
            )}
          </EmptyState>
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Name</th><th>Owner</th><th>Status</th><th>Tasks</th><th>Created</th></tr></thead>
                <tbody>
                  {res.data.map((p) => (
                    <tr key={p.id}>
                      <td><Link to={`/projects/${p.id}`}>{p.name}</Link></td>
                      <td>{p.owner_name}</td>
                      <td><Badge value={p.status} /></td>
                      <td>{p.task_count}</td>
                      <td>{new Date(p.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={page} total={res.total} limit={LIMIT} onChange={setPage} />
          </>
        )}
    </>
  );
}
