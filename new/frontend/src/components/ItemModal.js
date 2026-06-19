import { useState, useEffect } from 'react';

const empty = { name: '', barcode: '', category: '', price: '', cost: '', stock: '', lowStockThreshold: '', description: '' };

export default function ItemModal({ item, categories, onClose, onSave }) {
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (item) {
      setForm({
        name: item.name,
        barcode: item.barcode,
        category: item.category,
        price: item.price,
        cost: item.cost ?? '',
        stock: item.stock,
        lowStockThreshold: item.lowStockThreshold ?? '',
        description: item.description || '',
      });
    } else {
      setForm(empty);
    }
  }, [item]);

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!form.name.trim() || !form.barcode.trim() || form.price === '') {
      setError('Name, barcode, and price are required.');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        ...form,
        price: Number(form.price),
        cost: form.cost === '' ? 0 : Number(form.cost),
        stock: form.stock === '' ? 0 : Number(form.stock),
        lowStockThreshold: form.lowStockThreshold === '' ? null : Number(form.lowStockThreshold),
        category: form.category.trim() || 'Uncategorized',
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save item.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div className="card" style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <h2 style={{ marginTop: 0 }}>{item ? 'Edit Item' : 'Add New Item'}</h2>
        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Item Name</label>
            <input className="input" value={form.name} onChange={update('name')} required />
          </div>

          <div style={styles.row}>
            <div className="field" style={{ flex: 1 }}>
              <label>Barcode / QR Value</label>
              <input className="input" value={form.barcode} onChange={update('barcode')} required />
            </div>
            <div className="field" style={{ flex: 1 }}>
              <label>Category</label>
              <input
                className="input"
                list="category-options"
                value={form.category}
                onChange={update('category')}
                placeholder="e.g. Tops, Accessories"
              />
              <datalist id="category-options">
                {categories.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
          </div>

          <div style={styles.row}>
            <div className="field" style={{ flex: 1 }}>
              <label>Price ($)</label>
              <input className="input" type="number" min="0" step="0.01" value={form.price} onChange={update('price')} required />
            </div>
            <div className="field" style={{ flex: 1 }}>
              <label>Cost ($, optional)</label>
              <input className="input" type="number" min="0" step="0.01" value={form.cost} onChange={update('cost')} />
            </div>
          </div>

          <div style={styles.row}>
            <div className="field" style={{ flex: 1 }}>
              <label>Stock Quantity</label>
              <input className="input" type="number" min="0" value={form.stock} onChange={update('stock')} required />
            </div>
            <div className="field" style={{ flex: 1 }}>
              <label>Low Stock Alert At (optional)</label>
              <input
                className="input"
                type="number"
                min="0"
                placeholder="Uses store default"
                value={form.lowStockThreshold}
                onChange={update('lowStockThreshold')}
              />
            </div>
          </div>

          <div className="field">
            <label>Description (optional)</label>
            <textarea className="input" rows={2} value={form.description} onChange={update('description')} />
          </div>

          <div style={styles.actions}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? <span className="spinner" /> : item ? 'Save Changes' : 'Add Item'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(20, 17, 31, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    zIndex: 50,
  },
  modal: { width: '100%', maxWidth: 480, maxHeight: '90vh', overflowY: 'auto' },
  row: { display: 'flex', gap: 12 },
  actions: { display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 },
};
