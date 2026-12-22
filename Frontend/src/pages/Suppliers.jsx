import { useMemo, useState } from 'react';
import { Eye, Mail, Pencil, Phone, Plus, Search, Trash2 } from 'lucide-react';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { nextCode } from '../utils/helpers';

const blank = { name: '', contactPerson: '', phone: '', email: '', address: '' };

export default function Suppliers({ suppliers, setSuppliers, notify }) {
  const [search, setSearch] = useState('');
  const [mode, setMode] = useState(null);
  const [active, setActive] = useState(null);
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState({});

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return suppliers.filter(
      (s) =>
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.contactPerson.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q)
    );
  }, [suppliers, search]);

  const close = () => {
    setMode(null);
    setActive(null);
    setErrors({});
  };

  const handleSave = (e) => {
    e.preventDefault();
    const next = {};
    if (!form.name.trim()) next.name = 'Supplier name is required.';
    if (!form.contactPerson.trim()) next.contactPerson = 'Contact person is required.';
    if (!form.phone.trim()) next.phone = 'Phone is required.';
    if (!form.email.trim()) next.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 'Invalid email.';
    if (!form.address.trim()) next.address = 'Address is required.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const payload = {
      name: form.name.trim(),
      contactPerson: form.contactPerson.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      address: form.address.trim()
    };

    if (mode === 'add') {
      const created = { id: nextCode(suppliers, 'SUP'), ...payload };
      setSuppliers((prev) => [...prev, created]);
      notify(`Added supplier "${created.name}".`, 'success');
    } else if (active) {
      setSuppliers((prev) => prev.map((s) => (s.id === active.id ? { ...s, ...payload } : s)));
      notify(`Updated supplier "${payload.name}".`, 'success');
    }
    close();
  };

  const columns = [
    { key: 'id', label: 'ID', render: (r) => <span className="mono-tag">{r.id}</span> },
    {
      key: 'name',
      label: 'Supplier',
      render: (r) => (
        <div>
          <div className="cell-title">{r.name}</div>
          <div className="cell-desc">{r.contactPerson}</div>
        </div>
      )
    },
    {
      key: 'contact',
      label: 'Contact',
      render: (r) => (
        <div style={{ fontSize: 12.5, display: 'grid', gap: 3 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Phone size={12} color="#64748b" /> {r.phone}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--ink-500)' }}><Mail size={12} color="#64748b" /> {r.email}</span>
        </div>
      )
    },
    { key: 'address', label: 'Address', render: (r) => <span style={{ color: 'var(--ink-500)', fontSize: 13 }}>{r.address}</span> },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="row-actions">
          <button type="button" className="icon-action blue" title="View supplier" aria-label="View supplier" onClick={() => { setActive(r); setMode('view'); }}><Eye size={15} /></button>
          <button type="button" className="icon-action purple" title="Edit supplier" aria-label="Edit supplier" onClick={() => { setActive(r); setForm({ ...r }); setErrors({}); setMode('edit'); }}><Pencil size={15} /></button>
          <button type="button" className="icon-action red" title="Delete supplier" aria-label="Delete supplier" onClick={() => { setActive(r); setMode('delete'); }}><Trash2 size={15} /></button>
        </div>
      )
    }
  ];

  return (
    <div>
      <div className="page-head">
        <div>
          <h2>Suppliers</h2>
          <p>{suppliers.length} verified vendors in your directory</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => { setForm(blank); setErrors({}); setMode('add'); }}>
          <Plus size={16} /> Add Supplier
        </button>
      </div>

      <div className="sp-card">
        <div className="sp-card-header">
          <div className="table-search">
            <Search size={15} />
            <input type="text" placeholder="Search suppliers..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>
        <DataTable columns={columns} rows={filtered} emptyTitle="No suppliers found" />
      </div>

      <Modal
        open={mode === 'add' || mode === 'edit'}
        onClose={close}
        title={mode === 'add' ? 'Add Supplier' : `Edit Supplier (${active?.id})`}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={close}>Cancel</button>
            <button type="submit" form="sp-sup-form" className="btn btn-primary">Save</button>
          </>
        }
      >
        <form id="sp-sup-form" onSubmit={handleSave} noValidate>
          <div className="form-grid">
            <div className="field span-2">
              <label className="field-label">Supplier Name <span className="req">*</span></label>
              <input className={`input ${errors.name ? 'invalid' : ''}`} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              {errors.name && <span className="field-err">{errors.name}</span>}
            </div>
            <div className="field">
              <label className="field-label">Contact Person <span className="req">*</span></label>
              <input className={`input ${errors.contactPerson ? 'invalid' : ''}`} value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} />
              {errors.contactPerson && <span className="field-err">{errors.contactPerson}</span>}
            </div>
            <div className="field">
              <label className="field-label">Phone <span className="req">*</span></label>
              <input className={`input ${errors.phone ? 'invalid' : ''}`} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              {errors.phone && <span className="field-err">{errors.phone}</span>}
            </div>
            <div className="field span-2">
              <label className="field-label">Email <span className="req">*</span></label>
              <input type="email" className={`input ${errors.email ? 'invalid' : ''}`} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              {errors.email && <span className="field-err">{errors.email}</span>}
            </div>
            <div className="field span-2">
              <label className="field-label">Address <span className="req">*</span></label>
              <textarea className={`textarea ${errors.address ? 'invalid' : ''}`} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              {errors.address && <span className="field-err">{errors.address}</span>}
            </div>
          </div>
        </form>
      </Modal>

      <Modal open={mode === 'view' && !!active} onClose={close} title="Supplier Details" footer={<button type="button" className="btn btn-secondary" onClick={close}>Close</button>}>
        {active && (
          <div className="detail-grid">
            <div className="detail-tile"><div className="detail-k">ID</div><div className="detail-v">{active.id}</div></div>
            <div className="detail-tile"><div className="detail-k">Contact Person</div><div className="detail-v">{active.contactPerson}</div></div>
            <div className="detail-tile span-2"><div className="detail-k">Name</div><div className="detail-v">{active.name}</div></div>
            <div className="detail-tile"><div className="detail-k">Phone</div><div className="detail-v">{active.phone}</div></div>
            <div className="detail-tile"><div className="detail-k">Email</div><div className="detail-v">{active.email}</div></div>
            <div className="detail-tile span-2"><div className="detail-k">Address</div><div className="detail-v" style={{ fontWeight: 400 }}>{active.address}</div></div>
          </div>
        )}
      </Modal>

      <Modal
        open={mode === 'delete' && !!active}
        onClose={close}
        size="sm"
        title="Delete Supplier"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={close}>Cancel</button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                setSuppliers((prev) => prev.filter((s) => s.id !== active.id));
                notify(`Deleted supplier "${active.name}".`, 'info');
                close();
              }}
            >
              Delete
            </button>
          </>
        }
      >
        <p style={{ color: 'var(--ink-700)' }}>
          Remove supplier <strong>{active?.name}</strong>?
        </p>
      </Modal>
    </div>
  );
}
