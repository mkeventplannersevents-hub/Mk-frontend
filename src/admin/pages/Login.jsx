import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { useAdminAuth } from '../AdminAuth.jsx';
import useNoIndex from '../useNoIndex.js';
import usePageMeta from '../../usePageMeta.js';

export default function Login() {
  useNoIndex();
  usePageMeta('Admin Login | MK Event Planners', 'Private admin login.');
  const { status, login } = useAdminAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (status === 'in') return <Navigate to="/admin" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(username.trim(), password);
    } catch (err) {
      setError(err.status ? err.message : 'Cannot reach the server. Please check that the backend is running.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="adm-login-page">
      <form className="adm-login-card" onSubmit={submit}>
        <span className="adm-lock"><Lock size={26} aria-hidden="true" /></span>
        <h1>Admin login</h1>
        <p className="adm-sub">Sign in to manage your website.</p>

        <div className="field">
          <label htmlFor="adm-user">Username</label>
          <input
            id="adm-user" type="text" autoComplete="username" value={username}
            onChange={(e) => setUsername(e.target.value)} required
          />
        </div>

        <div className="field">
          <label htmlFor="adm-pass">Password</label>
          <div className="adm-pass">
            <input
              id="adm-pass" type={show ? 'text' : 'password'} autoComplete="current-password"
              value={password} onChange={(e) => setPassword(e.target.value)} required
            />
            <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'}>
              {show ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>
        </div>

        {error && <p className="adm-alert error" role="alert">{error}</p>}

        <button className="btn btn-dark adm-full" type="submit" disabled={busy || !username || !password}>
          {busy ? 'Signing in...' : 'Sign in'}
        </button>
        <Link to="/" className="adm-back">Back to website</Link>
      </form>
    </div>
  );
}