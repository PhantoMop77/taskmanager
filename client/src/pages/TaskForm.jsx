import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { useToast } from '../components/Toast';
import { ErrorBox, Field, Loader } from '../components/ui';

export default function TaskForm() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const editing = Boolean(id);

  const [f, setF] = useState({
    title: '', description: '', project_id: params.get('project') || '',
    assignee_id: '', priority: 'medium', status: 'open', due_date: '',
  });
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (e) => setF({ ...f, [e.target.name]: e.target.value });

  useEffect(() => {
    async function load() {
      try {
        const [p, u] = await Promise.all([api('/projects?limit=100&sort=name'), api('/users')]);
        setProjects(p.data);
        setUsers(u.data);
        if (editing) {
          const { task } = await api(`/tasks/${id}`);
          setF({
            title: task.title, description: task.description || '', project_id: String(task.project_id),
            assignee_id: task.assignee_id ? String(task.assignee_id) : '', priority: task.priority,
            status: task.status, due_date: task.due_date || '',
          });
        }
      } catch (e) {
        setLoadError(e.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, editing]);

  async function submit(e) {
    e.preventDefault();
    setError('');
    const er = {};
    if (f.title.trim().length < 3) er.title = 'Title must be at least 3 characters';
    if (!f.project_id) er.project_id = 'Choose a project';
    setErrors(er);
    if (Object.keys(er).length) return;

    setBusy(true);
    const body = { ...f, project_id: Number(f.project_id), assignee_id: f.assignee_id ? Number(f.assignee_id) : null, due_date: f.due_date || null };
    try {
      if (editing) await api(`/tasks/${id}`, { method: 'PUT', body });
      else await api('/tasks', { method: 'POST', body });
      toast(editing ? 'Task updated' : 'Task created');
      navigate(params.get('project') ? `/projects/${params.get('project')}` : '/tasks');
    } catch (err) {
      setError(err.message);
      setErrors(err.fields || {});
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <Loader />;
  if (loadError) return <ErrorBox message={loadError} />;

  return (
    <>
      <p><Link to="/tasks">← Back to tasks</Link></p>
      <h1>{editing ? 'Edit task' : 'New task'}</h1>
      <form className="card form" onSubmit={submit} noValidate>
        {error && <div className="alert error" role="alert">{error}</div>}
        <Field label="Title" error={errors.title}>
          <input name="title" value={f.title} onChange={set} maxLength={200} />
        </Field>
        <Field label="Description">
          <textarea name="description" rows="3" value={f.description} onChange={set} />
        </Field>
        <div className="grid2">
          <Field label="Project" error={errors.project_id}>
            <select name="project_id" value={f.project_id} onChange={set} disabled={editing}>
              <option value="">Select a project</option>
              {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </Field>
          <Field label="Assignee" error={errors.assignee_id}>
            <select name="assignee_id" value={f.assignee_id} onChange={set}>
              <option value="">Unassigned</option>
              {users.map((u) => <option key={u.id} value={u.id}>{u.name} ({u.role})</option>)}
            </select>
          </Field>
          <Field label="Priority" error={errors.priority}>
            <select name="priority" value={f.priority} onChange={set}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </Field>
          <Field label="Status" error={errors.status}>
            <select name="status" value={f.status} onChange={set}>
              <option value="open">Open</option>
              <option value="in_progress">In progress</option>
              <option value="completed">Completed</option>
            </select>
          </Field>
          <Field label="Due date" error={errors.due_date}>
            <input name="due_date" type="date" value={f.due_date} onChange={set} />
          </Field>
        </div>
        <div className="row">
          <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : 'Save task'}</button>
          <button type="button" className="btn" onClick={() => navigate(-1)}>Cancel</button>
        </div>
      </form>
    </>
  );
}
