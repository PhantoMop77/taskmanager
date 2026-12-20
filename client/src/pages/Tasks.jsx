import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, qs } from '../api';
import { useAuth } from '../AuthContext';
import { useDebounce } from '../hooks';
import TaskTable from '../components/TaskTable';
import { EmptyState, ErrorBox, Loader, Pagination } from '../components/ui';

const LIMIT = 10;

export default function Tasks() {
  const { user } = useAuth();
  const [f, setF] = useState({ search: '', status: '', priority: '', sort: 'newest' });
  const [page, setPage] = useState(1);
  const [res, setRes] = useState({ data: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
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
    api('/tasks?' + qs({ search, status: f.status, priority: f.priority, sort: f.sort, page, limit: LIMIT }))
      .then((d) => !cancelled && setRes(d))
      .catch((e) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [search, f.status, f.priority, f.sort, page, tick]);

  const reload = () => setTick((t) => t + 1);
  const filtered = f.search || f.status || f.priority;

  return (
    <>
      <div className="page-head">
        <h1>{user.role === 'member' ? 'My tasks' : 'Tasks'}</h1>
        {user.role !== 'member' && <Link className="btn primary" to="/tasks/new">New task</Link>}
      </div>

      <div className="filters">
        <input name="search" placeholder="Search tasks" value={f.search} onChange={update} />
        <select name="status" value={f.status} onChange={update}>
          <option value="">All statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In progress</option>
          <option value="completed">Completed</option>
        </select>
        <select name="priority" value={f.priority} onChange={update}>
          <option value="">All priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <select name="sort" value={f.sort} onChange={update}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="due">Due date</option>
          <option value="priority">Priority</option>
          <option value="title">Title A–Z</option>
          <option value="status">Status</option>
        </select>
      </div>

      {error ? <ErrorBox message={error} onRetry={reload} />
        : loading ? <Loader />
        : res.data.length === 0 ? (
          <EmptyState text={filtered ? 'No tasks match your filters.' : user.role === 'member' ? 'No tasks are assigned to you yet.' : 'No tasks yet.'} />
        ) : (
          <>
            <TaskTable tasks={res.data} onChanged={reload} />
            <Pagination page={page} total={res.total} limit={LIMIT} onChange={setPage} />
          </>
        )}
    </>
  );
}
