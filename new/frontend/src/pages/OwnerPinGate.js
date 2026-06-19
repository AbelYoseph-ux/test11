import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function OwnerPinGate() {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { verifyPin, logout, user } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await verifyPin(pin);
      navigate('/owner');
    } catch (err) {
      setError(err.response?.data?.message || 'Incorrect PIN.');
      setPin('');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.wrap}>
      <div className="card" style={styles.card}>
        <h1 style={styles.title}>Owner Portal</h1>
        <p style={styles.subtitle}>
          Welcome back{user?.storeName ? `, ${user.storeName}` : ''}. Enter your 6-digit PIN to continue.
        </p>

        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={handleSubmit}>
          <input
            className="input"
            style={styles.pinInput}
            inputMode="numeric"
            pattern="\d{6}"
            maxLength={6}
            autoFocus
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
            placeholder="••••••"
          />
          <button className="btn btn-primary btn-block" disabled={loading || pin.length !== 6} type="submit">
            {loading ? <span className="spinner" /> : 'Unlock'}
          </button>
        </form>

        <button className="btn btn-ghost btn-block" style={{ marginTop: 10 }} onClick={logout} type="button">
          Log out instead
        </button>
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
  card: { width: '100%', maxWidth: 360, textAlign: 'center' },
  title: { margin: 0, fontSize: '1.3rem' },
  subtitle: { color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: 20 },
  pinInput: {
    textAlign: 'center',
    fontSize: '1.6rem',
    letterSpacing: '0.5em',
    marginBottom: 16,
  },
};
