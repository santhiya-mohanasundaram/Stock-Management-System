import { useMemo, useState } from 'react';
import { ArrowUpFromLine, Plus, Search } from 'lucide-react';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { formatDate, nextCode, todayISO } from '../utils/helpers';

const reasons = [
  'Customer Fulfillment',
  'Department Issue',
  'New Hire Onboarding',
  'Branch Transfer',
  'Damaged / Write-off'
];

export default function StockOutward({
  stockOutward,
  setStockOutward,
  products,
  setProducts,
  notify
}) {
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    productId: '',
    quantity: 1,
    reason: reasons[0],
    date: todayISO()
  });
  const [errors, setErrors] = useState({});

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return stockOutward.filter((r) => {
      const dateOk = !dateFilter || r.date === dateFilter;
      const qOk =
        !q ||
        r.id.toLowerCase().includes(q) ||
        r.productName.toLowerCase().includes(q) ||
        (r.reason || '').toLowerCase().includes(q);
      return dateOk && qOk;
    });
  }, [stockOutward, search, dateFilter]);

  const currentProd = products.find((p) => p.id === form.productId);
  const remaining = currentProd ? currentProd.quantity - Math.floor(Number(form.quantity) || 0) : 0;
  const blocked = currentProd && remaining < 0;

  const openNew = () => {
    const first = products.find((p) => p.quantity > 0) || products[0];
    setForm({
      productId: first?.id || '',
      quantity: 1,
      reason: reasons[0],
      date: todayISO()
    });
    setErrors({});
    setOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const prod = products.find((p) => p.id === form.productId);
    const qty = Math.floor(Number(form.quantity) || 0);
    const next = {};
    if (!prod) next.productId = 'Select a product.';
    if (qty <= 0) next.quantity = 'Must be > 0.';
    else if (prod && qty > prod.quantity) {
      next.quantity = `Only ${prod.quantity} available. Negative stock is blocked.`;
    }
    if (!form.reason.trim()) next.reason = 'Reason required.';
    if (!form.date) next.date = 'Date required.';
    setErrors(next);
    if (Object.keys(next).length > 0) {
      if (prod && qty > prod.quantity) {
        notify(`Insufficient stock for "${prod.name}".`, 'error');
      }
      return;
    }

    const entry = {
      id: nextCode(stockOutward, 'OUT'),
      productId: form.productId,
      productName: prod.name,
      quantity: qty,
      reason: form.reason.trim(),
      date: form.date
    };

    setProducts((prev) =>
      prev.map((p) => (p.id === form.productId ? { ...p, quantity: Math.max(0, p.quantity - qty) } : p))
    );
    setStockOutward((prev) => [entry, ...prev]);
    notify(`Issued -${qty} units of "${prod.name}".`, 'success');
    setOpen(false);
  };

  const columns = [
    { key: 'id', label: 'Outward ID', render: (r) => <span className="mono-tag">{r.id}</span> },
    { key: 'productName', label: 'Product', render: (r) => <span className="cell-title">{r.productName}</span> },
    {
      key: 'quantity',
      label: 'Issued',
      render: (r) => (
        <span className="pill pill-red">
          <ArrowUpFromLine size={12} /> -{r.quantity}
        </span>
      )
    },
    { key: 'reason', label: 'Reason', render: (r) => <span style={{ color: 'var(--ink-500)' }}>{r.reason}</span> },
    { key: 'date', label: 'Date', render: (r) => formatDate(r.date) }
  ];

  return (
    <div>
      <div className="page-head">
        <div>
          <h2>Stock Outward</h2>
          <p>Issue stock safely with automatic negative-quantity prevention</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openNew}>
          <Plus size={16} /> Record Outward
        </button>
      </div>

      <div className="sp-card">
        <div className="sp-card-header">
          <div className="toolbar">
            <div className="toolbar-left">
              <div className="table-search">
                <Search size={15} />
                <input type="text" placeholder="Search product, ID, or reason..." aria-label="Search stock outward records" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <input type="date" className="ctrl-date" aria-label="Filter outward by date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} />
              {(dateFilter || search) && (
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setSearch(''); setDateFilter(''); }}>
                  Reset Filters
                </button>
              )}
            </div>
          </div>
        </div>
        <DataTable columns={columns} rows={filtered} emptyTitle="No outward logs found" />
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Record Stock Outward"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setOpen(false)}>Cancel</button>
            <button type="submit" form="sp-out-form" className="btn btn-primary" disabled={blocked}>
              Issue Stock
            </button>
          </>
        }
      >
        <form id="sp-out-form" onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="field span-2">
              <label className="field-label">Product <span className="req">*</span></label>
              <select className="select" value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })}>
                {products.map((p) => <option key={p.id} value={p.id}>{p.name} (Available: {p.quantity})</option>)}
              </select>
            </div>
            <div className="field">
              <label className="field-label">Issued Qty <span className="req">*</span></label>
              <input type="number" min="1" className={`input ${errors.quantity || blocked ? 'invalid' : ''}`} value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
              {errors.quantity && <span className="field-err">{errors.quantity}</span>}
            </div>
            <div className="field">
              <label className="field-label">Date <span className="req">*</span></label>
              <input type="date" className="input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            <div className="field span-2">
              <label className="field-label">Reason <span className="req">*</span></label>
              <input list="sp-reasons" className={`input ${errors.reason ? 'invalid' : ''}`} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
              <datalist id="sp-reasons">
                {reasons.map((r) => <option key={r} value={r} />)}
              </datalist>
              {errors.reason && <span className="field-err">{errors.reason}</span>}
            </div>
          </div>
          {currentProd && (
            <div className={`preview-strip ${blocked ? 'danger' : ''}`}>
              <span>Available: <strong>{currentProd.quantity}</strong></span>
              <span>
                {blocked ? <strong>Blocked: cannot go below 0 ({remaining})</strong> : <>Remaining: <strong>{remaining}</strong></>}
              </span>
            </div>
          )}
        </form>
      </Modal>
    </div>
  );
}
