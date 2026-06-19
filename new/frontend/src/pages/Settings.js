import { useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Settings() {
  const { updateUser } = useAuth();
  const [settings, setSettings] = useState(null);

  const [pinForm, setPinForm] = useState({ currentPin: '', newPin: '', confirmPin: '' });
  const [pinMsg, setPinMsg] = useState(null);

  const [emailForm, setEmailForm] = useState('');
  const [emailMsg, setEmailMsg] = useState(null);

  const [storeForm, setStoreForm] = useState({ storeName: '', lowStockThreshold: '' });
  const [storeMsg, setStoreMsg] = useState(null);

  useEffect(() => {
    api.get('/settings').then((res) => {
      setSettings(res.data);
      setEmailForm(res.data.notificationEmail);
      setStoreForm({ storeName: res.data.storeName, lowStockThreshold: res.data.lowStockThreshold });
    });
  }, []);

  async function handlePinChange(e) {
    e.preventDefault();
    setPinMsg(null);
    if (pinForm.newPin !== pinForm.confirmPin) {
      setPinMsg({ type: 'error', text: 'New PINs do not match.' });
      return;
    }
    if (!/^\d{6}$/.test(pinForm.newPin)) {
      setPinMsg({ type: 'error', text: 'New PIN must be exactly 6 digits.' });
      return;
    }
    try {
      await api.put('/settings/pin', { currentPin: pinForm.currentPin, newPin: pinForm.newPin });
      setPinMsg({ type: 'success', text: 'PIN updated successfully.' });
      setPinForm({ currentPin: '', newPin: '', confirmPin: '' });
    } catch (err) {
      setPinMsg({ type: 'error', text: err.response?.data?.message || 'Failed to update PIN.' });
    }
  }

  async function handleEmailChange(e) {
    e.preventDefault();
    setEmailMsg(null);
    try {
      const { data } = await api.put('/settings/notification-email', { email: emailForm });
      setEmailMsg({ type: 'success', text: `Notifications will now be sent to ${data.notificationEmail}.` });
    } catch (err) {
      setEmailMsg({ type: 'error', text: err.response?.data?.message || 'Failed to update email.' });
    }
  }

  async function handleStoreChange(e) {
    e.preventDefault();
    setStoreMsg(null);
    try {
      await api.put('/settings/store', {
        storeName: storeForm.storeName,
        lowStockThreshold: Number(storeForm.lowStockThreshold),
      });
      updateUser({ storeName: storeForm.storeName });
      setStoreMsg({ type: 'success', text: 'Store settings saved.' });
    } catch (err) {
      setStoreMsg({ type: 'error', text: err.response?.data?.message || 'Failed to save.' });
    }
  }

  async function handleThemeToggle() {
    const nextTheme = settings.theme === 'dark' ? 'light' : 'dark';
    const { data } = await api.put('/settings/theme', { theme: nextTheme });
    setSettings((s) => ({ ...s, theme: data.theme }));
    updateUser({ theme: data.theme });
  }

  if (!settings) return <p style={{ color: 'var(--text-muted)' }}>Loading settings…</p>;

  return (
    <div>
      <h1 style={{ marginTop: 0 }}>Settings</h1>

      <div style={styles.grid}>
        {/* Theme */}
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Appearance</h3>
          <p style={styles.desc}>Switch between light and dark mode. Saved to your account.</p>
          <button className="btn btn-secondary" onClick={handleThemeToggle}>
            Switch to {settings.theme === 'dark' ? 'Light' : 'Dark'} Mode
          </button>
        </div>

        {/* Store info */}
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Store Info</h3>
          {storeMsg && <div className={storeMsg.type === 'error' ? 'error-banner' : 'success-banner'}>{storeMsg.text}</div>}
          <form onSubmit={handleStoreChange}>
            <div className="field">
              <label>Store Name</label>
              <input
                className="input"
                value={storeForm.storeName}
                onChange={(e) => setStoreForm((f) => ({ ...f, storeName: e.target.value }))}
              />
            </div>
            <div className="field">
              <label>Default Low Stock Threshold</label>
              <input
                className="input"
                type="number"
                min="0"
                value={storeForm.lowStockThreshold}
                onChange={(e) => setStoreForm((f) => ({ ...f, lowStockThreshold: e.target.value }))}
              />
            </div>
            <button className="btn btn-primary" type="submit">
              Save
            </button>
          </form>
        </div>

        {/* Notification email */}
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Scan Notification Email</h3>
          <p style={styles.desc}>Where "item checked out" alerts get sent.</p>
          {emailMsg && <div className={emailMsg.type === 'error' ? 'error-banner' : 'success-banner'}>{emailMsg.text}</div>}
          <form onSubmit={handleEmailChange}>
            <div className="field">
              <label>Notification Email</label>
              <input className="input" type="email" value={emailForm} onChange={(e) => setEmailForm(e.target.value)} required />
            </div>
            <button className="btn btn-primary" type="submit">
              Update Email
            </button>
          </form>
        </div>

        {/* PIN */}
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Owner Portal PIN</h3>
          <p style={styles.desc}>Change the 6-digit PIN used to unlock this portal.</p>
          {pinMsg && <div className={pinMsg.type === 'error' ? 'error-banner' : 'success-banner'}>{pinMsg.text}</div>}
          <form onSubmit={handlePinChange}>
            <div className="field">
              <label>Current PIN</label>
              <input
                className="input"
                inputMode="numeric"
                maxLength={6}
                value={pinForm.currentPin}
                onChange={(e) => setPinForm((f) => ({ ...f, currentPin: e.target.value.replace(/\D/g, '') }))}
                required
              />
            </div>
            <div className="field">
              <label>New PIN</label>
              <input
                className="input"
                inputMode="numeric"
                maxLength={6}
                value={pinForm.newPin}
                onChange={(e) => setPinForm((f) => ({ ...f, newPin: e.target.value.replace(/\D/g, '') }))}
                required
              />
            </div>
            <div className="field">
              <label>Confirm New PIN</label>
              <input
                className="input"
                inputMode="numeric"
                maxLength={6}
                value={pinForm.confirmPin}
                onChange={(e) => setPinForm((f) => ({ ...f, confirmPin: e.target.value.replace(/\D/g, '') }))}
                required
              />
            </div>
            <button className="btn btn-primary" type="submit">
              Update PIN
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

const styles = {
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 },
  desc: { color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: -8 },
};
