import { useEffect, useState, useCallback } from 'react';
import api from '../api/client';
import ItemModal from '../components/ItemModal';

export default function Inventory() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalItem, setModalItem] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [itemsRes, catRes] = await Promise.all([
        api.get('/items', { params: { search, category } }),
        api.get('/items/categories'),
      ]);
      setItems(itemsRes.data);
      setCategories(catRes.data);
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load inventory.');
    } finally {
      setLoading(false);
    }
  }, [search, category]);

  useEffect(() => {
    const timeout = setTimeout(load, 250); // debounce search typing
    return () => clearTimeout(timeout);
  }, [load]);

  function openAdd() {
    setModalItem(null);
    setShowModal(true);
  }

  function openEdit(item) {
    setModalItem(item);
    setShowModal(true);
  }

  async function handleSave(payload) {
    if (modalItem) {
      await api.put(`/items/${modalItem._id}`, payload);
    } else {
      await api.post('/items', payload);
    }
    setShowModal(false);
    load();
  }

  async function handleDelete(item) {
    if (!window.confirm(`Delete "${item.name}"? This cannot be undone.`)) return;
    await api.delete(`/items/${item._id}`);
    load();
  }

  return (
    <div>
      <div style={styles.header}>
        <h1 style={{ margin: 0 }}>Inventory</h1>
        <button className="btn btn-primary" onClick={openAdd}>
          + Add Item
        </button>
      </div>

      <div style={styles.filters}>
        <input
          className="input"
          placeholder="Search by name or barcode…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: 1 }}
        />
        <select className="select" value={category} onChange={(e) => setCategory(e.target.value)} style={{ maxWidth: 200 }}>
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <p style={{ padding: 20, color: 'var(--text-muted)' }}>Loading…</p>
        ) : items.length === 0 ? (
          <p style={{ padding: 20, color: 'var(--text-muted)' }}>No items found. Add your first item to get started.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Barcode</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item._id}>
                  <td>{item.name}</td>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>{item.barcode}</td>
                  <td>{item.category}</td>
                  <td>${item.price.toFixed(2)}</td>
                  <td>
                    {item.stock === 0 ? (
                      <span className="badge badge-danger">Out of stock</span>
                    ) : (
                      item.stock
                    )}
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <button className="btn btn-secondary" style={styles.smallBtn} onClick={() => openEdit(item)}>
                      Edit
                    </button>
                    <button className="btn btn-danger" style={styles.smallBtn} onClick={() => handleDelete(item)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <ItemModal item={modalItem} categories={categories} onClose={() => setShowModal(false)} onSave={handleSave} />
      )}
    </div>
  );
}

const styles = {
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  filters: { display: 'flex', gap: 10, marginBottom: 16 },
  smallBtn: { padding: '6px 12px', fontSize: '0.8rem', marginRight: 6 },
};
