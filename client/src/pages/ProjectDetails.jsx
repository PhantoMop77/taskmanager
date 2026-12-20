import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, qs } from '../api';
import { useAuth } from '../AuthContext';
import { useToast } from '../components/Toast';
import ProjectForm from '../components/ProjectForm';
import TaskTable from '../components/TaskTable';
import { Badge, EmptyState, ErrorBox, Loader } from '../components/ui';

export default function ProjectDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      const p = await api(`/projects/${id}`);
      const t = await api('/tasks?' + qs({ project_id: id, limit: 100, sort: 'priority' }));
      setProject(p.project);
      setTasks(t.data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { setLoading(true); load(); }, [load]);

  async function save(values) {
    await api(`/projects/${id}`, { method: 'PUT', body: values });
    toast('Project updated');
    setEditing(false);
    load();
  }

  async function remove() {
    if (!window.confirm('Delete this project and all of its tasks?')) return;
    try {
      await api(`/projects/${id}`, { method: 'DELETE' });
      toast('Project deleted');
      navigate('/projects');
    } catch (e) {
      toast(e.message, 'error');
    }
  }

  if (loading) return <Loader />;
  if (error) return <ErrorBox message={error} onRetry={load} />;

  const canManage = user.role === 'admin' || (user.role === 'manager' && project.owner_id === user.id);

  return (
    <>
      <p><Link to="/projects">← Back to projects</Link></p>

      {editing ? (
        <ProjectForm initial={project} label="Save changes" onSubmit={save} onCancel={() => setEditing(false)} />
      ) : (
        <div className="card">
          <div className="page-head">
            <h1>{project.name}</h1>
            <Badge value={project.status} />
          </div>
          <p>{project.description || <span className="muted">No description.</span>}</p>
          <p className="muted">Owner: {project.owner_name} · Created {new Date(project.created_at).toLocaleDateString()}</p>
          {canManage && (
            <div className="row">
              <button className="btn" onClick={() => setEditing(true)}>Edit project</button>
              <button className="btn danger" onClick={remove}>Delete project</button>
            </div>
          )}
        </div>
      )}

      <div className="page-head">
        <h2>{user.role === 'member' ? 'Your tasks in this project' : 'Tasks'}</h2>
        {canManage && <Link className="btn primary" to={`/tasks/new?project=${project.id}`}>Add task</Link>}
      </div>

      {tasks.length === 0 ? (
        <EmptyState text="No tasks in this project yet." />
      ) : (
        <TaskTable tasks={tasks} showProject={false} onChanged={load} />
      )}
    </>
  );
}
