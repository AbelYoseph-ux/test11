import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [form, setForm] = useState({ storeName: '', email: '', password: '', pin: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, signupOwner } = useAuth();
  const navigate = useNavigate();

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        const user = await login(form.email, form.password);
        navigate(user.role === 'owner' ? '/owner/pin' : '/worker');
      } else {
        await signupOwner(form);
        navigate('/owner/pin');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.wrap}>
      <div className="card" style={styles.card}>
        <div style={styles.brand}>
          <div style={styles.logo}>IT</div>
          <h1 style={styles.title}>Inventory Tracker</h1>
          <p style={styles.subtitle}>Inventory management & theft prevention for boutiques</p>
        </div>

        <div style={styles.tabs}>
          <button
            style={mode === 'login' ? styles.tabActive : styles.tab}
            onClick={() => setMode('login')}
            type="button"
          >
            Sign In
          </button>
          <button
            style={mode === 'signup' ? styles.tabActive : styles.tab}
            onClick={() => setMode('signup')}
            type="button"
          >
            Create Store Account
          </button>
        </div>

        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <div className="field">
              <label>Store Name</label>
              <input
                className="input"
                value={form.storeName}
                onChange={update('storeName')}
                placeholder="e.g. Velvet & Vine Boutique"
                required
              />
            </div>
          )}

          <div className="field">
            <label>Email</label>
            <input
              className="input"
              type="email"
              value={form.email}
              onChange={update('email')}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="field">
            <label>Password</label>
            <input
              className="input"
              type="password"
              value={form.password}
              onChange={update('password')}
              placeholder="At least 8 characters"
              minLength={8}
              required
            />
          </div>

          {mode === 'signup' && (
            <div className="field">
              <label>Owner Portal PIN (6 digits)</label>
              <input
                className="input"
                inputMode="numeric"
                pattern="\d{6}"
                maxLength={6}
                value={form.pin}
                onChange={update('pin')}
                placeholder="••••••"
                required
              />
            </div>
          )}

          <button className="btn btn-primary btn-block" disabled={loading} type="submit">
            {loading ? <span className="spinner" /> : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <p style={styles.note}>
          {mode === 'login'
            ? 'Workers: ask your store owner to create your login. Owners: sign in here, then unlock the Owner Portal with your PIN.'
            : 'This creates the store owner account. You can add worker logins from the Owner Portal afterward.'}
        </p>
      </div>
    </div>
  );
}

const styles = {
  wrap: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    background: 'linear-gradient(160deg, var(--bg-soft), var(--bg))',
  },
  card: { width: '100%', maxWidth: 420 },
  brand: { textAlign: 'center', marginBottom: 24 },
  logo: {
    width: 52,
    height: 52,
    margin: '0 auto 12px',
    borderRadius: 14,
    background: 'var(--accent)',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 800,
    fontSize: 18,
  },
  title: { margin: 0, fontSize: '1.5rem' },
  subtitle: { margin: '6px 0 0', color: 'var(--text-muted)', fontSize: '0.88rem' },
  tabs: {
    display: 'flex',
    background: 'var(--bg-soft)',
    borderRadius: 10,
    padding: 4,
    marginBottom: 20,
  },
  tab: {
    flex: 1,
    padding: '9px 0',
    border: 'none',
    background: 'transparent',
    color: 'var(--text-muted)',
    borderRadius: 8,
    fontWeight: 600,
    cursor: 'pointer',
    fontSize: '0.85rem',
  },
  tabActive: {
    flex: 1,
    padding: '9px 0',
    border: 'none',
    background: 'var(--bg-elevated)',
    color: 'var(--accent-dark)',
    borderRadius: 8,
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
    fontSize: '0.85rem',
  },
  note: { fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 16, lineHeight: 1.5 },
};
