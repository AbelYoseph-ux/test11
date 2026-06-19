import { useEffect, useState, useCallback } from 'react';
import api from '../api/client';

const empty = { name: '', email: '', password: '' };

export default function Workers() {
  const [workers, setWorkers] = useState([]);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    const { data } = await api.get('/workers');
    setWorkers(data);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleCreate(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setCreating(true);
    try {
      await api.post('/workers', form);
      setForm(empty);
      setSuccess(`Worker account created for ${form.email}.`);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create worker.');
    } finally {
      setCreating(false);
    }
  }

  async function toggleActive(worker) {
    await api.put(`/workers/${worker._id}`, { active: !worker.active });
    load();
  }

  async function handleDelete(worker) {
    if (!window.confirm(`Remove worker "${worker.name}"? They will no longer be able to log in.`)) return;
    await api.delete(`/workers/${worker._id}`);
    load();
  }

  return (
    <div>
      <h1 style={{ marginTop: 0 }}>Workers</h1>

      <div className="card" style={{ marginBottom: 20, maxWidth: 480 }}>
        <h3 style={{ marginTop: 0 }}>Add Worker Account</h3>
        {error && <div className="error-banner">{error}</div>}
        {success && <div className="success-banner">{success}</div>}
        <form onSubmit={handleCreate}>
          <div className="field">
            <label>Full Name</label>
            <input className="input" value={form.name} onChange={update('name')} required />
          </div>
          <div className="field">
            <label>Email</label>
            <input className="input" type="email" value={form.email} onChange={update('email')} required />
          </div>
          <div className="field">
            <label>Temporary Password</label>
            <input
              className="input"
              type="password"
              minLength={8}
              value={form.password}
              onChange={update('password')}
              placeholder="At least 8 characters"
              required
            />
          </div>
          <button className="btn btn-primary btn-block" disabled={creating} type="submit">
            {creating ? <span className="spinner" /> : 'Create Worker Account'}
          </button>
        </form>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {workers.length === 0 ? (
          <p style={{ padding: 20, color: 'var(--text-muted)' }}>No worker accounts yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {workers.map((w) => (
                <tr key={w._id}>
                  <td>{w.name}</td>
                  <td>{w.email}</td>
                  <td>
                    {w.active ? (
                      <span className="badge badge-success">Active</span>
                    ) : (
                      <span className="badge badge-danger">Disabled</span>
                    )}
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <button className="btn btn-secondary" style={styles.smallBtn} onClick={() => toggleActive(w)}>
                      {w.active ? 'Disable' : 'Enable'}
                    </button>
                    <button className="btn btn-danger" style={styles.smallBtn} onClick={() => handleDelete(w)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

const styles = {
  smallBtn: { padding: '6px 12px', fontSize: '0.8rem', marginRight: 6 },
};
