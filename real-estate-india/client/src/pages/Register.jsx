import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { errMsg } from '../api';
import { useAuth } from '../auth.jsx';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'buyer' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const user = await register(form);
      navigate(user.role === 'seller' ? '/seller/properties/new' : '/search', { replace: true });
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container page narrow">
      <h1>Create your account</h1>
      <form className="stack" onSubmit={submit}>
        <fieldset>
          <legend>I want to</legend>
          <label className="check">
            <input type="radio" name="role" checked={form.role === 'buyer'} onChange={() => setForm({ ...form, role: 'buyer' })} />
            Buy a property
          </label>
          <label className="check">
            <input type="radio" name="role" checked={form.role === 'seller'} onChange={() => setForm({ ...form, role: 'seller' })} />
            Sell a property
          </label>
        </fieldset>
        <label>
          Full name
          <input value={form.name} onChange={set('name')} autoComplete="name" required />
        </label>
        <label>
          Email
          <input type="email" value={form.email} onChange={set('email')} autoComplete="email" required />
        </label>
        <label>
          Mobile number
          <input value={form.phone} onChange={set('phone')} inputMode="numeric" autoComplete="tel" placeholder="10-digit number" required />
        </label>
        <label>
          Password
          <input type="password" value={form.password} onChange={set('password')} minLength="6" autoComplete="new-password" required />
          <span className="muted small">At least 6 characters</span>
        </label>
        {error && <p className="alert alert-error">{error}</p>}
        <button className="btn btn-primary" disabled={busy}>
          {busy ? 'Creating account…' : 'Create account'}
        </button>
      </form>
      <p className="muted">
        Already registered? <Link to="/login">Log in</Link>
      </p>
    </div>
  );
}
