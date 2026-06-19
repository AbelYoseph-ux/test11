import { useEffect, useState } from 'react';
import api from '../api/client';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/dashboard')
      .then((res) => setData(res.data))
      .catch((e) => setError(e.response?.data?.message || 'Failed to load dashboard.'));
  }, []);

  if (error) return <div className="error-banner">{error}</div>;
  if (!data) return <p style={{ color: 'var(--text-muted)' }}>Loading dashboard…</p>;

  return (
    <div>
      <h1 style={{ marginTop: 0 }}>Dashboard</h1>

      <div style={styles.statGrid}>
        <StatCard label="Total Items" value={data.totalItems} />
        <StatCard label="Units in Stock" value={data.totalStockUnits} />
        <StatCard label="Sales Today" value={`$${data.salesToday.revenue.toFixed(2)}`} accent />
        <StatCard label="Items Sold Today" value={data.salesToday.count} />
      </div>

      <div style={styles.twoCol}>
        <div className="card">
          <h3 style={styles.sectionTitle}>
            Out of Stock <span className="badge badge-danger">{data.outOfStock.length}</span>
          </h3>
          {data.outOfStock.length === 0 ? (
            <p style={styles.empty}>Nothing is out of stock. 🎉</p>
          ) : (
            <ul style={styles.list}>
              {data.outOfStock.map((item) => (
                <li key={item._id} style={styles.listItem}>
                  <span>{item.name}</span>
                  <span className="badge badge-danger">0 left</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card">
          <h3 style={styles.sectionTitle}>
            Low Stock <span className="badge badge-warning">{data.lowStock.length}</span>
          </h3>
          {data.lowStock.length === 0 ? (
            <p style={styles.empty}>No items are running low.</p>
          ) : (
            <ul style={styles.list}>
              {data.lowStock.map((item) => (
                <li key={item._id} style={styles.listItem}>
                  <span>{item.name}</span>
                  <span className="badge badge-warning">{item.stock} left</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <h3 style={styles.sectionTitle}>Today's Activity</h3>
        {data.salesToday.scans.length === 0 ? (
          <p style={styles.empty}>No items have been checked out yet today.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Price</th>
                <th>Worker</th>
                <th>Time</th>
                <th>Email</th>
              </tr>
            </thead>
            <tbody>
              {data.salesToday.scans.map((s) => (
                <tr key={s.id}>
                  <td>{s.itemName}</td>
                  <td>${s.price.toFixed(2)}</td>
                  <td>{s.worker}</td>
                  <td>{new Date(s.time).toLocaleTimeString()}</td>
                  <td>
                    {s.emailSent ? (
                      <span className="badge badge-success">Sent</span>
                    ) : (
                      <span className="badge badge-danger">Failed</span>
                    )}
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

function StatCard({ label, value, accent }) {
  return (
    <div className="card" style={{ padding: 18 }}>
      <div style={styles.statLabel}>{label}</div>
      <div style={{ ...styles.statValue, color: accent ? 'var(--accent)' : 'var(--text)' }}>{value}</div>
    </div>
  );
}

const styles = {
  statGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14, marginBottom: 20 },
  statLabel: { fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: 6 },
  statValue: { fontSize: '1.6rem', fontWeight: 800 },
  twoCol: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 },
  sectionTitle: { display: 'flex', alignItems: 'center', gap: 10, marginTop: 0 },
  list: { listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 },
  listItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  empty: { color: 'var(--text-muted)', fontSize: '0.88rem' },
};
