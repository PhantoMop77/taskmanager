import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import { useToast } from './Toast';
import { Badge, formatDate, isOverdue } from './ui';

export default function TaskTable({ tasks, showProject = true, onChanged }) {
  const { user } = useAuth();
  const toast = useToast();

  const canManage = (t) => user.role === 'admin' || (user.role === 'manager' && t.project_owner_id === user.id);
  const canStatus = (t) => canManage(t) || t.assignee_id === user.id;

  async function changeStatus(t, status) {
    try {
      await api(`/tasks/${t.id}/status`, { method: 'PATCH', body: { status } });
      toast('Status updated');
      onChanged();
    } catch (e) {
      toast(e.message, 'error');
    }
  }

  async function remove(t) {
    if (!window.confirm(`Delete task "${t.title}"?`)) return;
    try {
      await api(`/tasks/${t.id}`, { method: 'DELETE' });
      toast('Task deleted');
      onChanged();
    } catch (e) {
      toast(e.message, 'error');
    }
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Title</th>
            {showProject && <th>Project</th>}
            <th>Assignee</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Due</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((t) => (
            <tr key={t.id}>
              <td>{t.title}</td>
              {showProject && <td><Link to={`/projects/${t.project_id}`}>{t.project_name}</Link></td>}
              <td>{t.assignee_name || <span className="muted">Unassigned</span>}</td>
              <td><Badge value={t.priority} /></td>
              <td>
                {canStatus(t) ? (
                  <select className="status-select" value={t.status} onChange={(e) => changeStatus(t, e.target.value)}>
                    <option value="open">Open</option>
                    <option value="in_progress">In progress</option>
                    <option value="completed">Completed</option>
                  </select>
                ) : <Badge value={t.status} />}
              </td>
              <td className={isOverdue(t) ? 'overdue' : ''}>{formatDate(t.due_date)}{isOverdue(t) && ' (overdue)'}</td>
              <td className="actions">
                {canManage(t) && (
                  <>
                    <Link className="btn small" to={`/tasks/${t.id}/edit`}>Edit</Link>
                    <button className="btn small danger" onClick={() => remove(t)}>Delete</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
