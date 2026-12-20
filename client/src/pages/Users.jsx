import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import { useToast } from '../components/Toast';
import { EmptyState, ErrorBox, Loader } from '../components/ui';

export default function Users() {
  const { user: me } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setError('');
    api('/users')
      .then((d) => setUsers(d.data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  async function changeRole(u, role) {
    try {
      await api(`/users/${u.id}`, { method: 'PUT', body: { role } });
      toast(`${u.name} is now ${role}`);
      load();
    } catch (e) {
      toast(e.message, 'error');
    }
  }

  async function remove(u) {
    if (!window.confirm(`Delete ${u.name}? Their tasks will become unassigned.`)) return;
    try {
      await api(`/users/${u.id}`, { method: 'DELETE' });
      toast('User deleted');
      load();
    } catch (e) {
      toast(e.message, 'error');
    }
  }

  if (loading) return <Loader />;
  if (error) return <ErrorBox message={error} onRetry={load} />;

  return (
    <>
      <h1>Users</h1>
      {users.length === 0 ? <EmptyState text="No users found." /> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th></th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.name}{u.id === me.id && <span className="muted"> (you)</span>}</td>
                  <td>{u.email}</td>
                  <td>
                    <select className="status-select" value={u.role} disabled={u.id === me.id} onChange={(e) => changeRole(u, e.target.value)}>
                      <option value="member">Member</option>
                      <option value="manager">Manager</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td>{new Date(u.created_at).toLocaleDateString()}</td>
                  <td className="actions">
                    {u.id !== me.id && <button className="btn small danger" onClick={() => remove(u)}>Delete</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
