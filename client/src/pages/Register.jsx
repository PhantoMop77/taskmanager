import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { Field } from '../components/ui';

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (e) => setF({ ...f, [e.target.name]: e.target.value });

  if (user) return <Navigate to="/" replace />;

  async function submit(e) {
    e.preventDefault();
    setError('');
    const er = {};
    if (f.name.trim().length < 2) er.name = 'Name must be at least 2 characters';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) er.email = 'Enter a valid email address';
    if (f.password.length < 8) er.password = 'Password must be at least 8 characters';
    if (f.confirm !== f.password) er.confirm = 'Passwords do not match';
    setErrors(er);
    if (Object.keys(er).length) return;

    setBusy(true);
    try {
      await register(f.name, f.email, f.password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
      setErrors(err.fields || {});
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={submit} noValidate>
        <h1>Create account</h1>
        {error && <div className="alert error" role="alert">{error}</div>}
        <Field label="Full name" error={errors.name}>
          <input name="name" value={f.name} onChange={set} autoComplete="name" />
        </Field>
        <Field label="Email" error={errors.email}>
          <input name="email" type="email" value={f.email} onChange={set} autoComplete="email" />
        </Field>
        <Field label="Password" error={errors.password}>
          <input name="password" type="password" value={f.password} onChange={set} autoComplete="new-password" />
        </Field>
        <Field label="Confirm password" error={errors.confirm}>
          <input name="confirm" type="password" value={f.confirm} onChange={set} autoComplete="new-password" />
        </Field>
        <button className="btn primary" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
        <p className="muted">Already registered? <Link to="/login">Log in</Link></p>
      </form>
    </div>
  );
}
