import { useMemo, useState } from 'react';
import { Eye, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { nextCode } from '../utils/helpers';

export default function Categories({ categories, setCategories, products, setProducts, notify }) {
  const [search, setSearch] = useState('');
  const [mode, setMode] = useState(null);
  const [active, setActive] = useState(null);
  const [form, setForm] = useState({ name: '', description: '' });
  const [errors, setErrors] = useState({});

  const counts = useMemo(() => {
    const map = {};
    products.forEach((p) => {
      map[p.category] = (map[p.category] || 0) + 1;
    });
    return map;
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return categories.filter(
      (c) => !q || c.name.toLowerCase().includes(q) || c.id.toLowerCase().includes(q)
    );
  }, [categories, search]);

  const close = () => {
    setMode(null);
    setActive(null);
    setErrors({});
  };

  const handleSave = (e) => {
    e.preventDefault();
    const next = {};
    if (!form.name.trim()) next.name = 'Category name is required.';
    const dup = categories.some(
      (c) =>
        c.name.toLowerCase() === form.name.trim().toLowerCase() &&
        (mode === 'add' || c.id !== active?.id)
    );
    if (dup) next.name = 'Category already exists.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    if (mode === 'add') {
      const created = {
        id: nextCode(categories, 'CAT'),
        name: form.name.trim(),
        description: form.description.trim()
      };
      setCategories((prev) => [...prev, created]);
      notify(`Category "${created.name}" created.`, 'success');
    } else if (active) {
      const oldName = active.name;
      const newName = form.name.trim();
      setCategories((prev) =>
        prev.map((c) =>
          c.id === active.id
            ? { ...c, name: newName, description: form.description.trim() }
            : c
        )
      );
      if (oldName !== newName && setProducts) {
        setProducts((prev) =>
          prev.map((p) => (p.category === oldName ? { ...p, category: newName } : p))
        );
      }
      notify(`Category "${newName}" updated.`, 'success');
    }
    close();
  };

  const columns = [
    { key: 'id', label: 'ID', render: (r) => <span className="mono-tag">{r.id}</span> },
    { key: 'name', label: 'Category Name', render: (r) => <span className="cell-title">{r.name}</span> },
    { key: 'description', label: 'Description', render: (r) => <span style={{ color: 'var(--ink-500)' }}>{r.description || '—'}</span> },
    { key: 'count', label: 'Products', render: (r) => <span className="pill pill-blue">{counts[r.name] || 0} items</span> },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="row-actions">
          <button type="button" className="icon-action blue" title="View category" aria-label="View category" onClick={() => { setActive(r); setMode('view'); }}><Eye size={15} /></button>
          <button type="button" className="icon-action purple" title="Edit category" aria-label="Edit category" onClick={() => { setActive(r); setForm({ name: r.name, description: r.description || '' }); setErrors({}); setMode('edit'); }}><Pencil size={15} /></button>
          <button type="button" className="icon-action red" title="Delete category" aria-label="Delete category" onClick={() => { setActive(r); setMode('delete'); }}><Trash2 size={15} /></button>
        </div>
      )
    }
  ];

  return (
    <div>
      <div className="page-head">
        <div>
          <h2>Categories</h2>
          <p>{categories.length} product groups configured</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => { setForm({ name: '', description: '' }); setErrors({}); setMode('add'); }}>
          <Plus size={16} /> Add Category
        </button>
      </div>

      <div className="sp-card">
        <div className="sp-card-header">
          <div className="table-search">
            <Search size={15} />
            <input type="text" placeholder="Search categories..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>
        <DataTable columns={columns} rows={filtered} emptyTitle="No categories found" />
      </div>

      <Modal
        open={mode === 'add' || mode === 'edit'}
        onClose={close}
        size="sm"
        title={mode === 'add' ? 'Add Category' : `Edit Category (${active?.id})`}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={close}>Cancel</button>
            <button type="submit" form="sp-cat-form" className="btn btn-primary">Save</button>
          </>
        }
      >
        <form id="sp-cat-form" onSubmit={handleSave} noValidate>
          <div className="field">
            <label className="field-label">Category Name <span className="req">*</span></label>
            <input className={`input ${errors.name ? 'invalid' : ''}`} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            {errors.name && <span className="field-err">{errors.name}</span>}
          </div>
          <div className="field">
            <label className="field-label">Description</label>
            <textarea className="textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
        </form>
      </Modal>

      <Modal open={mode === 'view' && !!active} onClose={close} size="sm" title="Category Details" footer={<button type="button" className="btn btn-secondary" onClick={close}>Close</button>}>
        {active && (
          <div className="detail-grid">
            <div className="detail-tile"><div className="detail-k">ID</div><div className="detail-v">{active.id}</div></div>
            <div className="detail-tile"><div className="detail-k">Products</div><div className="detail-v">{counts[active.name] || 0}</div></div>
            <div className="detail-tile span-2"><div className="detail-k">Name</div><div className="detail-v">{active.name}</div></div>
            <div className="detail-tile span-2"><div className="detail-k">Description</div><div className="detail-v" style={{ fontWeight: 400 }}>{active.description || '—'}</div></div>
          </div>
        )}
      </Modal>

      <Modal
        open={mode === 'delete' && !!active}
        onClose={close}
        size="sm"
        title="Delete Category"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={close}>Cancel</button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                setCategories((prev) => prev.filter((c) => c.id !== active.id));
                notify(`Deleted category "${active.name}".`, 'info');
                close();
              }}
            >
              Delete
            </button>
          </>
        }
      >
        <p style={{ color: 'var(--ink-700)' }}>
          Delete category <strong>{active?.name}</strong>?
          {(counts[active?.name] || 0) > 0 && (
            <span style={{ display: 'block', marginTop: 8, color: 'var(--amber-600)', fontSize: 13 }}>
              Note: {counts[active.name]} product(s) currently belong to this category.
            </span>
          )}
        </p>
      </Modal>
    </div>
  );
}
