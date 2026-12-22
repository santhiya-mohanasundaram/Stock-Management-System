import { useMemo, useState } from 'react';
import { Eye, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { formatCurrency, getStockMeta, nextCode } from '../utils/helpers';

const blank = {
  name: '',
  sku: '',
  category: '',
  description: '',
  quantity: 0,
  unitPrice: '',
  minStockLevel: 5
};

export default function Products({ products, setProducts, categories, notify }) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('default');
  const [mode, setMode] = useState(null);
  const [active, setActive] = useState(null);
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState({});

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      const hit =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q);
      const catOk = catFilter === 'All' || p.category === catFilter;
      const stOk = statusFilter === 'All' || getStockMeta(p.quantity, p.minStockLevel).key === statusFilter;
      return hit && catOk && stOk;
    });
    if (sortBy === 'name-asc') return [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === 'name-desc') return [...list].sort((a, b) => b.name.localeCompare(a.name));
    if (sortBy === 'price-asc') return [...list].sort((a, b) => Number(a.unitPrice) - Number(b.unitPrice));
    if (sortBy === 'price-desc') return [...list].sort((a, b) => Number(b.unitPrice) - Number(a.unitPrice));
    if (sortBy === 'qty-asc') return [...list].sort((a, b) => Number(a.quantity) - Number(b.quantity));
    if (sortBy === 'qty-desc') return [...list].sort((a, b) => Number(b.quantity) - Number(a.quantity));
    return list;
  }, [products, search, catFilter, statusFilter, sortBy]);

  const close = () => {
    setMode(null);
    setActive(null);
    setErrors({});
  };

  const openAdd = () => {
    setForm({ ...blank, category: categories[0]?.name || '' });
    setErrors({});
    setActive(null);
    setMode('add');
  };

  const openEdit = (row) => {
    setActive(row);
    setForm({
      name: row.name,
      sku: row.sku,
      category: row.category,
      description: row.description || '',
      quantity: row.quantity,
      unitPrice: row.unitPrice,
      minStockLevel: row.minStockLevel
    });
    setErrors({});
    setMode('edit');
  };

  const handleSave = (e) => {
    e.preventDefault();
    const next = {};
    if (!form.name.trim()) next.name = 'Product name is required.';
    if (!form.sku.trim()) next.sku = 'SKU is required.';
    if (!form.category) next.category = 'Select a category.';
    if (form.quantity === '' || Number(form.quantity) < 0) next.quantity = 'Must be 0 or greater.';
    if (form.unitPrice === '' || Number(form.unitPrice) <= 0) next.unitPrice = 'Must be greater than 0.';
    if (form.minStockLevel === '' || Number(form.minStockLevel) < 0) {
      next.minStockLevel = 'Must be 0 or greater.';
    }
    const dupSku = products.some(
      (p) =>
        p.sku.toLowerCase() === form.sku.trim().toLowerCase() &&
        (mode === 'add' || p.id !== active?.id)
    );
    if (dupSku) next.sku = 'SKU already exists.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim().toUpperCase(),
      category: form.category,
      description: form.description.trim(),
      quantity: Math.max(0, Math.floor(Number(form.quantity) || 0)),
      unitPrice: Number(form.unitPrice),
      minStockLevel: Math.max(0, Math.floor(Number(form.minStockLevel) || 0))
    };

    if (mode === 'add') {
      const created = { id: nextCode(products, 'PRD'), ...payload };
      setProducts((prev) => [created, ...prev]);
      notify(`Added "${created.name}".`, 'success');
    } else if (active) {
      setProducts((prev) => prev.map((p) => (p.id === active.id ? { ...p, ...payload } : p)));
      notify(`Updated "${payload.name}".`, 'success');
    }
    close();
  };

  const handleDelete = () => {
    if (!active) return;
    setProducts((prev) => prev.filter((p) => p.id !== active.id));
    notify(`Deleted "${active.name}".`, 'info');
    close();
  };

  const columns = [
    { key: 'id', label: 'ID', render: (r) => <span className="mono-tag">{r.id}</span> },
    {
      key: 'name',
      label: 'Product',
      render: (r) => (
        <div>
          <div className="cell-title">{r.name}</div>
          <div className="cell-desc">SKU: {r.sku}</div>
        </div>
      )
    },
    { key: 'category', label: 'Category', render: (r) => <span className="pill pill-purple">{r.category}</span> },
    {
      key: 'quantity',
      label: 'Stock Level',
      render: (r) => {
        const meta = getStockMeta(r.quantity, r.minStockLevel);
        const pct = Math.min(100, Math.round((r.quantity / Math.max(1, r.minStockLevel * 2)) * 100));
        return (
          <div className="stock-meter">
            <div>
              <strong>{r.quantity}</strong>{' '}
              <span style={{ color: 'var(--ink-500)', fontSize: 12 }}>/ min {r.minStockLevel}</span>
            </div>
            <div className="stock-meter-track">
              <div className={`stock-meter-bar ${meta.bar}`} style={{ width: `${r.quantity === 0 ? 4 : pct}%` }} />
            </div>
          </div>
        );
      }
    },
    { key: 'unitPrice', label: 'Unit Price', render: (r) => <strong>{formatCurrency(r.unitPrice)}</strong> },
    {
      key: 'status',
      label: 'Status',
      render: (r) => {
        const meta = getStockMeta(r.quantity, r.minStockLevel);
        return <span className={`pill pill-${meta.pill}`}>{meta.label}</span>;
      }
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="row-actions">
          <button type="button" className="icon-action blue" title="View" onClick={() => { setActive(r); setMode('view'); }}>
            <Eye size={15} />
          </button>
          <button type="button" className="icon-action purple" title="Edit" onClick={() => openEdit(r)}>
            <Pencil size={15} />
          </button>
          <button type="button" className="icon-action red" title="Delete" onClick={() => { setActive(r); setMode('delete'); }}>
            <Trash2 size={15} />
          </button>
        </div>
      )
    }
  ];

  return (
    <div>
      <div className="page-head">
        <div>
          <h2>Product Catalog</h2>
          <p>{products.length} products tracked in StockPilot</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAdd}>
          <Plus size={16} /> Add Product
        </button>
      </div>

      <div className="sp-card">
        <div className="sp-card-header">
          <div className="toolbar">
            <div className="toolbar-left">
              <div className="table-search">
                <Search size={15} />
                <input
                  type="text"
                  placeholder="Search product name, SKU, or ID..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <select className="ctrl-select" value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
                <option value="All">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
              <select className="ctrl-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by stock status">
                <option value="All">All Statuses</option>
                <option value="in">In Stock</option>
                <option value="low">Low Stock</option>
                <option value="out">Out of Stock</option>
              </select>
              <select className="ctrl-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)} aria-label="Sort products">
                <option value="default">Sort: Default</option>
                <option value="name-asc">Name: A to Z</option>
                <option value="name-desc">Name: Z to A</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="qty-asc">Stock: Low to High</option>
                <option value="qty-desc">Stock: High to Low</option>
              </select>
            </div>
          </div>
        </div>
        <DataTable columns={columns} rows={filtered} emptyTitle="No products found" />
      </div>

      <Modal
        open={mode === 'add' || mode === 'edit'}
        onClose={close}
        title={mode === 'add' ? 'Add New Product' : `Edit Product (${active?.id})`}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={close}>Cancel</button>
            <button type="submit" form="sp-prod-form" className="btn btn-primary">
              {mode === 'add' ? 'Create Product' : 'Save Changes'}
            </button>
          </>
        }
      >
        <form id="sp-prod-form" onSubmit={handleSave} noValidate>
          <div className="form-grid">
            <div className="field span-2">
              <label className="field-label">Product Name <span className="req">*</span></label>
              <input className={`input ${errors.name ? 'invalid' : ''}`} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              {errors.name && <span className="field-err">{errors.name}</span>}
            </div>
            <div className="field">
              <label className="field-label">SKU <span className="req">*</span></label>
              <input className={`input ${errors.sku ? 'invalid' : ''}`} value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
              {errors.sku && <span className="field-err">{errors.sku}</span>}
            </div>
            <div className="field">
              <label className="field-label">Category <span className="req">*</span></label>
              <select className={`select ${errors.category ? 'invalid' : ''}`} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option value="">Select Category</option>
                {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
              {errors.category && <span className="field-err">{errors.category}</span>}
            </div>
            <div className="field">
              <label className="field-label">Quantity <span className="req">*</span></label>
              <input type="number" min="0" className={`input ${errors.quantity ? 'invalid' : ''}`} value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
              {errors.quantity && <span className="field-err">{errors.quantity}</span>}
            </div>
            <div className="field">
              <label className="field-label">Unit Price ($) <span className="req">*</span></label>
              <input type="number" min="0.01" step="0.01" className={`input ${errors.unitPrice ? 'invalid' : ''}`} value={form.unitPrice} onChange={(e) => setForm({ ...form, unitPrice: e.target.value })} />
              {errors.unitPrice && <span className="field-err">{errors.unitPrice}</span>}
            </div>
            <div className="field span-2">
              <label className="field-label">Minimum Stock Level <span className="req">*</span></label>
              <input type="number" min="0" className={`input ${errors.minStockLevel ? 'invalid' : ''}`} value={form.minStockLevel} onChange={(e) => setForm({ ...form, minStockLevel: e.target.value })} />
              {errors.minStockLevel && <span className="field-err">{errors.minStockLevel}</span>}
            </div>
            <div className="field span-2">
              <label className="field-label">Description</label>
              <textarea className="textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
          </div>
        </form>
      </Modal>

      <Modal open={mode === 'view' && !!active} onClose={close} title="Product Details" footer={<button type="button" className="btn btn-secondary" onClick={close}>Close</button>}>
        {active && (
          <div className="detail-grid">
            <div className="detail-tile"><div className="detail-k">Product ID</div><div className="detail-v">{active.id}</div></div>
            <div className="detail-tile"><div className="detail-k">SKU</div><div className="detail-v">{active.sku}</div></div>
            <div className="detail-tile span-2"><div className="detail-k">Name</div><div className="detail-v">{active.name}</div></div>
            <div className="detail-tile"><div className="detail-k">Category</div><div className="detail-v">{active.category}</div></div>
            <div className="detail-tile"><div className="detail-k">Unit Price</div><div className="detail-v">{formatCurrency(active.unitPrice)}</div></div>
            <div className="detail-tile"><div className="detail-k">Quantity</div><div className="detail-v">{active.quantity} units</div></div>
            <div className="detail-tile"><div className="detail-k">Min Level</div><div className="detail-v">{active.minStockLevel} units</div></div>
            <div className="detail-tile span-2"><div className="detail-k">Description</div><div className="detail-v" style={{ fontWeight: 400 }}>{active.description || '—'}</div></div>
          </div>
        )}
      </Modal>

      <Modal
        open={mode === 'delete' && !!active}
        onClose={close}
        title="Delete Product"
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={close}>Cancel</button>
            <button type="button" className="btn btn-danger" onClick={handleDelete}>Delete</button>
          </>
        }
      >
        <p style={{ color: 'var(--ink-700)' }}>
          Permanently remove <strong>{active?.name}</strong> ({active?.id}) from inventory?
        </p>
      </Modal>
    </div>
  );
}
