import { useState } from 'react';
import { Field } from './ui';

export default function ProjectForm({ initial, onSubmit, onCancel, label }) {
  const [f, setF] = useState(initial || { name: '', description: '', status: 'active' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (e) => setF({ ...f, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    const er = {};
    if (f.name.trim().length < 2) er.name = 'Name must be at least 2 characters';
    setErrors(er);
    if (Object.keys(er).length) return;

    setBusy(true);
    try {
      await onSubmit(f);
    } catch (err) {
      setError(err.message);
      setErrors(err.fields || {});
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card form" onSubmit={submit} noValidate>
      {error && <div className="alert error">{error}</div>}
      <Field label="Project name" error={errors.name}>
        <input name="name" value={f.name} onChange={set} maxLength={150} />
      </Field>
      <Field label="Description" error={errors.description}>
        <textarea name="description" rows="3" value={f.description || ''} onChange={set} />
      </Field>
      <Field label="Status" error={errors.status}>
        <select name="status" value={f.status} onChange={set}>
          <option value="active">Active</option>
          <option value="on_hold">On hold</option>
          <option value="completed">Completed</option>
        </select>
      </Field>
      <div className="row">
        <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : label}</button>
        <button type="button" className="btn" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
