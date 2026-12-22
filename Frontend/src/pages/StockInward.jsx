import { useMemo, useState } from 'react';
import { ArrowDownToLine, Plus, Search } from 'lucide-react';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { formatDate, nextCode, todayISO } from '../utils/helpers';

export default function StockInward({
  stockInward,
  setStockInward,
  products,
  setProducts,
  suppliers,
  notify
}) {
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    productId: '',
    supplierId: '',
    quantity: 1,
    date: todayISO(),
    referenceNo: ''
  });
  const [errors, setErrors] = useState({});

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return stockInward.filter((r) => {
      const dateOk = !dateFilter || r.date === dateFilter;
      const qOk =
        !q ||
        r.id.toLowerCase().includes(q) ||
        r.productName.toLowerCase().includes(q) ||
        r.supplierName.toLowerCase().includes(q) ||
        (r.referenceNo || '').toLowerCase().includes(q);
      return dateOk && qOk;
    });
  }, [stockInward, search, dateFilter]);

  const currentProd = products.find((p) => p.id === form.productId);

  const openNew = () => {
    setForm({
      productId: products[0]?.id || '',
      supplierId: suppliers[0]?.id || '',
      quantity: 1,
      date: todayISO(),
      referenceNo: `GRN-${new Date().getFullYear()}-${stockInward.length + 101}`
    });
    setErrors({});
    setOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (!form.productId) next.productId = 'Select a product.';
    if (!form.supplierId) next.supplierId = 'Select a supplier.';
    if (Number(form.quantity) <= 0) next.quantity = 'Must be > 0.';
    if (!form.date) next.date = 'Date required.';
    if (!form.referenceNo.trim()) next.referenceNo = 'Reference required.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const prod = products.find((p) => p.id === form.productId);
    const sup = suppliers.find((s) => s.id === form.supplierId);
    const qty = Math.floor(Number(form.quantity));

    const entry = {
      id: nextCode(stockInward, 'INW'),
      productId: form.productId,
      productName: prod?.name || 'Unknown',
      supplierId: form.supplierId,
      supplierName: sup?.name || 'Unknown',
      quantity: qty,
      date: form.date,
      referenceNo: form.referenceNo.trim()
    };

    setProducts((prev) =>
      prev.map((p) => (p.id === form.productId ? { ...p, quantity: p.quantity + qty } : p))
    );
    setStockInward((prev) => [entry, ...prev]);
    notify(`Recorded +${qty} units for "${prod?.name}".`, 'success');
    setOpen(false);
  };

  const columns = [
    { key: 'id', label: 'Inward ID', render: (r) => <span className="mono-tag">{r.id}</span> },
    { key: 'productName', label: 'Product', render: (r) => <span className="cell-title">{r.productName}</span> },
    { key: 'supplierName', label: 'Supplier' },
    {
      key: 'quantity',
      label: 'Received',
      render: (r) => (
        <span className="pill pill-green">
          <ArrowDownToLine size={12} /> +{r.quantity}
        </span>
      )
    },
    { key: 'referenceNo', label: 'Reference', render: (r) => <span className="mono-tag">{r.referenceNo}</span> },
    { key: 'date', label: 'Date', render: (r) => formatDate(r.date) }
  ];

  return (
    <div>
      <div className="page-head">
        <div>
          <h2>Stock Inward</h2>
          <p>Log incoming shipments — product quantities update automatically</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openNew}>
          <Plus size={16} /> Record Inward
        </button>
      </div>

      <div className="sp-card">
        <div className="sp-card-header">
          <div className="toolbar">
            <div className="toolbar-left">
              <div className="table-search">
                <Search size={15} />
                <input type="text" placeholder="Search product, supplier, ref..." aria-label="Search stock inward records" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <input type="date" className="ctrl-date" aria-label="Filter inward by date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} />
              {(dateFilter || search) && (
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setSearch(''); setDateFilter(''); }}>
                  Reset Filters
                </button>
              )}
            </div>
          </div>
        </div>
        <DataTable columns={columns} rows={filtered} emptyTitle="No inward logs found" />
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Record Stock Inward"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setOpen(false)}>Cancel</button>
            <button type="submit" form="sp-in-form" className="btn btn-primary">Save Inward</button>
          </>
        }
      >
        <form id="sp-in-form" onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="field span-2">
              <label className="field-label">Product <span className="req">*</span></label>
              <select className="select" value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })}>
                {products.map((p) => <option key={p.id} value={p.id}>{p.name} (Stock: {p.quantity})</option>)}
              </select>
            </div>
            <div className="field span-2">
              <label className="field-label">Supplier <span className="req">*</span></label>
              <select className="select" value={form.supplierId} onChange={(e) => setForm({ ...form, supplierId: e.target.value })}>
                {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="field">
              <label className="field-label">Received Qty <span className="req">*</span></label>
              <input type="number" min="1" className={`input ${errors.quantity ? 'invalid' : ''}`} value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
              {errors.quantity && <span className="field-err">{errors.quantity}</span>}
            </div>
            <div className="field">
              <label className="field-label">Date <span className="req">*</span></label>
              <input type="date" className="input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            <div className="field span-2">
              <label className="field-label">Reference No. <span className="req">*</span></label>
              <input className={`input ${errors.referenceNo ? 'invalid' : ''}`} value={form.referenceNo} onChange={(e) => setForm({ ...form, referenceNo: e.target.value })} />
              {errors.referenceNo && <span className="field-err">{errors.referenceNo}</span>}
            </div>
          </div>
          {currentProd && (
            <div className="preview-strip">
              <span>Current stock: <strong>{currentProd.quantity}</strong></span>
              <span>New stock: <strong>{currentProd.quantity + Math.max(0, Math.floor(Number(form.quantity) || 0))}</strong></span>
            </div>
          )}
        </form>
      </Modal>
    </div>
  );
}
