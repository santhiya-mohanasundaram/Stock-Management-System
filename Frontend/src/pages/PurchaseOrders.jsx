import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Eye,
  PackageCheck,
  Pencil,
  Plus,
  Search,
  Trash2,
  XCircle
} from 'lucide-react';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import {
  formatCurrency,
  formatDate,
  getOrderPill,
  nextCode,
  nextPoCode,
  todayISO
} from '../utils/helpers';

export default function PurchaseOrders({
  purchaseOrders,
  setPurchaseOrders,
  products,
  setProducts,
  suppliers,
  stockInward,
  setStockInward,
  notify
}) {
  const location = useLocation();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [mode, setMode] = useState(null);
  const [active, setActive] = useState(null);

  const [supplierId, setSupplierId] = useState('');
  const [orderDate, setOrderDate] = useState(todayISO());
  const [expectedDeliveryDate, setExpectedDeliveryDate] = useState(todayISO());
  const [items, setItems] = useState([{ productId: '', quantity: 1, unitPrice: 0 }]);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const preId = location.state?.preselectProductId;
    if (preId && products.length && suppliers.length) {
      const prod = products.find((p) => p.id === preId);
      if (prod) {
        setSupplierId(suppliers[0].id);
        setOrderDate(todayISO());
        setExpectedDeliveryDate(todayISO());
        setItems([
          {
            productId: prod.id,
            quantity: Math.max(10, prod.minStockLevel * 2 - prod.quantity),
            unitPrice: prod.unitPrice
          }
        ]);
        setErrors({});
        setActive(null);
        setMode('create');
      }
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, location.pathname, navigate, products, suppliers]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return purchaseOrders.filter((po) => {
      const okStatus = statusFilter === 'All' || po.status === statusFilter;
      const okSearch =
        !q ||
        po.id.toLowerCase().includes(q) ||
        po.supplierName.toLowerCase().includes(q) ||
        po.items.some((i) => i.productName.toLowerCase().includes(q));
      return okStatus && okSearch;
    });
  }, [purchaseOrders, search, statusFilter]);

  const total = useMemo(
    () => items.reduce((sum, i) => sum + (Number(i.quantity) || 0) * (Number(i.unitPrice) || 0), 0),
    [items]
  );

  const close = () => {
    setMode(null);
    setActive(null);
    setErrors({});
  };

  const openCreate = () => {
    setSupplierId(suppliers[0]?.id || '');
    setOrderDate(todayISO());
    const eta = new Date();
    eta.setDate(eta.getDate() + 7);
    setExpectedDeliveryDate(eta.toISOString().split('T')[0]);
    setItems([{ productId: products[0]?.id || '', quantity: 1, unitPrice: products[0]?.unitPrice || 0 }]);
    setErrors({});
    setMode('create');
  };

  const openEdit = (po) => {
    setActive(po);
    setSupplierId(po.supplierId);
    setOrderDate(po.orderDate);
    setExpectedDeliveryDate(po.expectedDeliveryDate);
    setItems(po.items.map((i) => ({ productId: i.productId, quantity: i.quantity, unitPrice: i.unitPrice })));
    setErrors({});
    setMode('edit');
  };

  const updateItem = (idx, key, val) => {
    setItems((prev) =>
      prev.map((row, i) => {
        if (i !== idx) return row;
        if (key === 'productId') {
          const found = products.find((p) => p.id === val);
          return { ...row, productId: val, unitPrice: found ? found.unitPrice : row.unitPrice };
        }
        return { ...row, [key]: val };
      })
    );
  };

  const handleSave = (e) => {
    e.preventDefault();
    const next = {};
    if (!supplierId) next.supplierId = 'Select a supplier.';
    if (!orderDate) next.orderDate = 'Order date required.';
    if (!expectedDeliveryDate || expectedDeliveryDate < orderDate) {
      next.expectedDeliveryDate = 'Valid delivery date required.';
    }
    if (items.some((i) => !i.productId || Number(i.quantity) <= 0 || Number(i.unitPrice) <= 0)) {
      next.items = 'Every line item needs a product, quantity > 0, and unit price > 0.';
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const sup = suppliers.find((s) => s.id === supplierId);
    const enriched = items.map((i) => {
      const prod = products.find((p) => p.id === i.productId);
      return {
        productId: i.productId,
        productName: prod?.name || 'Unknown',
        quantity: Math.floor(Number(i.quantity)),
        unitPrice: Number(i.unitPrice)
      };
    });
    const sum = enriched.reduce((acc, i) => acc + i.quantity * i.unitPrice, 0);

    if (mode === 'create') {
      const created = {
        id: nextPoCode(purchaseOrders),
        supplierId,
        supplierName: sup?.name || 'Unknown',
        orderDate,
        expectedDeliveryDate,
        status: 'Pending',
        items: enriched,
        totalAmount: sum
      };
      setPurchaseOrders((prev) => [created, ...prev]);
      notify(`Purchase Order ${created.id} created.`, 'success');
    } else if (active) {
      setPurchaseOrders((prev) =>
        prev.map((po) =>
          po.id === active.id
            ? {
                ...po,
                supplierId,
                supplierName: sup?.name || po.supplierName,
                orderDate,
                expectedDeliveryDate,
                items: enriched,
                totalAmount: sum
              }
            : po
        )
      );
      notify(`Purchase Order ${active.id} updated.`, 'success');
    }
    close();
  };

  const approveOrder = (po) => {
    setPurchaseOrders((prev) => prev.map((x) => (x.id === po.id ? { ...x, status: 'Approved' } : x)));
    notify(`${po.id} approved.`, 'success');
  };

  const cancelOrder = (po) => {
    if (po.status === 'Received') return;
    setPurchaseOrders((prev) => prev.map((x) => (x.id === po.id ? { ...x, status: 'Cancelled' } : x)));
    notify(`${po.id} cancelled.`, 'warning');
  };

  const receiveOrder = (po) => {
    if (po.status === 'Received' || po.receivedAt) {
      notify(`${po.id} was already received. Stock unchanged.`, 'warning');
      return;
    }
    if (po.status === 'Cancelled') return;
    const today = todayISO();

    setProducts((prev) =>
      prev.map((prod) => {
        const added = po.items
          .filter((i) => i.productId === prod.id)
          .reduce((s, i) => s + Number(i.quantity || 0), 0);
        return added > 0 ? { ...prod, quantity: prod.quantity + added } : prod;
      })
    );

    let running = [...stockInward];
    const logs = po.items.map((i) => {
      const rec = {
        id: nextCode(running, 'INW'),
        productId: i.productId,
        productName: i.productName,
        supplierId: po.supplierId,
        supplierName: po.supplierName,
        quantity: i.quantity,
        date: today,
        referenceNo: po.id
      };
      running = [...running, rec];
      return rec;
    });
    setStockInward((prev) => [...logs, ...prev]);

    setPurchaseOrders((prev) =>
      prev.map((x) => (x.id === po.id ? { ...x, status: 'Received', receivedAt: today } : x))
    );
    notify(`${po.id} received! Stock quantities updated.`, 'success');
  };

  const columns = [
    { key: 'id', label: 'PO ID', render: (r) => <span className="mono-tag">{r.id}</span> },
    {
      key: 'supplierName',
      label: 'Supplier',
      render: (r) => (
        <div>
          <div className="cell-title">{r.supplierName}</div>
          <div className="cell-desc">{r.items.length} line item(s)</div>
        </div>
      )
    },
    {
      key: 'dates',
      label: 'Timeline',
      render: (r) => (
        <div style={{ fontSize: 12.5 }}>
          <div>{formatDate(r.orderDate)}</div>
          <div className="cell-desc">ETA {formatDate(r.expectedDeliveryDate)}</div>
        </div>
      )
    },
    {
      key: 'qty',
      label: 'Units',
      render: (r) => `${r.items.reduce((s, i) => s + Number(i.quantity || 0), 0)} units`
    },
    { key: 'totalAmount', label: 'Total', render: (r) => <strong>{formatCurrency(r.totalAmount)}</strong> },
    { key: 'status', label: 'Status', render: (r) => <span className={`pill pill-${getOrderPill(r.status)}`}>{r.status}</span> },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="row-actions">
          <button type="button" className="icon-action blue" title="View order" aria-label="View order" onClick={() => { setActive(r); setMode('view'); }}><Eye size={15} /></button>
          {(r.status === 'Pending' || r.status === 'Approved') && (
            <button type="button" className="icon-action purple" title="Edit order" aria-label="Edit order" onClick={() => openEdit(r)}><Pencil size={15} /></button>
          )}
          {r.status === 'Pending' && (
            <button type="button" className="icon-action green" title="Approve order" aria-label="Approve order" onClick={() => approveOrder(r)}><CheckCircle2 size={15} /></button>
          )}
          {(r.status === 'Pending' || r.status === 'Approved') && (
            <button type="button" className="icon-action green" title="Receive order" aria-label="Receive order" onClick={() => receiveOrder(r)}><PackageCheck size={15} /></button>
          )}
          {(r.status === 'Pending' || r.status === 'Approved') && (
            <button type="button" className="icon-action red" title="Cancel order" aria-label="Cancel order" onClick={() => cancelOrder(r)}><XCircle size={15} /></button>
          )}
          <button type="button" className="icon-action red" title="Delete order" aria-label="Delete order" onClick={() => { setActive(r); setMode('delete'); }}><Trash2 size={15} /></button>
        </div>
      )
    }
  ];

  return (
    <div>
      <div className="page-head">
        <div>
          <h2>Purchase Orders</h2>
          <p>Stock increases only when marked <strong>Received</strong> (one-time guard active)</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} /> New Purchase Order
        </button>
      </div>

      <div className="sp-card">
        <div className="sp-card-header">
          <div className="toolbar">
            <div className="toolbar-left">
              <div className="table-search">
                <Search size={15} />
                <input type="text" placeholder="Search PO ID, supplier, product..." value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <select className="ctrl-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Received">Received</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </div>
        <DataTable columns={columns} rows={filtered} emptyTitle="No purchase orders found" />
      </div>

      <Modal
        open={mode === 'create' || mode === 'edit'}
        onClose={close}
        size="lg"
        title={mode === 'create' ? 'Create Purchase Order' : `Edit ${active?.id}`}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={close}>Cancel</button>
            <button type="submit" form="sp-po-form" className="btn btn-primary">
              {mode === 'create' ? 'Create PO' : 'Save Changes'}
            </button>
          </>
        }
      >
        <form id="sp-po-form" onSubmit={handleSave} noValidate>
          <div className="form-grid">
            <div className="field span-2">
              <label className="field-label">Supplier <span className="req">*</span></label>
              <select className={`select ${errors.supplierId ? 'invalid' : ''}`} value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
                <option value="">Select Supplier</option>
                {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              {errors.supplierId && <span className="field-err">{errors.supplierId}</span>}
            </div>
            <div className="field">
              <label className="field-label">Order Date</label>
              <input type="date" className="input" value={orderDate} onChange={(e) => setOrderDate(e.target.value)} />
            </div>
            <div className="field">
              <label className="field-label">Expected Delivery</label>
              <input type="date" className={`input ${errors.expectedDeliveryDate ? 'invalid' : ''}`} value={expectedDeliveryDate} onChange={(e) => setExpectedDeliveryDate(e.target.value)} />
              {errors.expectedDeliveryDate && <span className="field-err">{errors.expectedDeliveryDate}</span>}
            </div>
          </div>

          <div className="po-builder">
            <div className="po-builder-head">
              <strong>Line Items</strong>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setItems((p) => [...p, { productId: products[0]?.id || '', quantity: 1, unitPrice: products[0]?.unitPrice || 0 }])}
              >
                <Plus size={14} /> Add Line
              </button>
            </div>
            {errors.items && <div className="inline-error">{errors.items}</div>}
            {items.map((item, idx) => (
              <div key={idx} className="po-builder-row">
                <div className="field" style={{ marginBottom: 0 }}>
                  <label className="field-label">Product</label>
                  <select className="select" value={item.productId} onChange={(e) => updateItem(idx, 'productId', e.target.value)}>
                    <option value="">Select Product</option>
                    {products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.quantity} in stock)</option>)}
                  </select>
                </div>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label className="field-label">Qty</label>
                  <input type="number" min="1" className="input" value={item.quantity} onChange={(e) => updateItem(idx, 'quantity', e.target.value)} />
                </div>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label className="field-label">Unit Price ($)</label>
                  <input type="number" min="0.01" step="0.01" className="input" value={item.unitPrice} onChange={(e) => updateItem(idx, 'unitPrice', e.target.value)} />
                </div>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label className="field-label">Subtotal</label>
                  <div className="input" style={{ background: '#f1f5f9', fontWeight: 700 }}>
                    {formatCurrency((Number(item.quantity) || 0) * (Number(item.unitPrice) || 0))}
                  </div>
                </div>
                <button
                  type="button"
                  className="icon-action red"
                  style={{ width: 40, height: 40 }}
                  disabled={items.length === 1}
                  onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
            <div className="po-summary-bar">
              <span>Grand Total:</span>
              <span className="po-summary-value">{formatCurrency(total)}</span>
            </div>
          </div>
        </form>
      </Modal>

      <Modal
        open={mode === 'view' && !!active}
        onClose={close}
        size="lg"
        title={`Purchase Order ${active?.id}`}
        footer={
          <>
            {(active?.status === 'Pending' || active?.status === 'Approved') && (
              <button type="button" className="btn btn-success" onClick={() => { receiveOrder(active); close(); }}>
                <PackageCheck size={16} /> Mark Received
              </button>
            )}
            <button type="button" className="btn btn-secondary" onClick={close}>Close</button>
          </>
        }
      >
        {active && (
          <div>
            <div className="detail-grid" style={{ marginBottom: 16 }}>
              <div className="detail-tile"><div className="detail-k">Supplier</div><div className="detail-v">{active.supplierName}</div></div>
              <div className="detail-tile"><div className="detail-k">Status</div><div className="detail-v"><span className={`pill pill-${getOrderPill(active.status)}`}>{active.status}</span></div></div>
              <div className="detail-tile"><div className="detail-k">Order Date</div><div className="detail-v">{formatDate(active.orderDate)}</div></div>
              <div className="detail-tile"><div className="detail-k">Expected Delivery</div><div className="detail-v">{formatDate(active.expectedDeliveryDate)}</div></div>
            </div>
            <div className="sp-card">
              <div className="table-scroll">
                <table className="sp-table" style={{ minWidth: 460 }}>
                  <thead><tr><th>Product</th><th>Qty</th><th>Unit Price</th><th>Line Total</th></tr></thead>
                  <tbody>
                    {active.items.map((i, idx) => (
                      <tr key={idx}>
                        <td className="cell-title">{i.productName}</td>
                        <td>{i.quantity}</td>
                        <td>{formatCurrency(i.unitPrice)}</td>
                        <td><strong>{formatCurrency(i.quantity * i.unitPrice)}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="po-summary-bar" style={{ padding: '14px 20px', marginTop: 0 }}>
                <span>Total Amount:</span>
                <span className="po-summary-value">{formatCurrency(active.totalAmount)}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={mode === 'delete' && !!active}
        onClose={close}
        size="sm"
        title="Delete Purchase Order"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={close}>Cancel</button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                setPurchaseOrders((prev) => prev.filter((po) => po.id !== active.id));
                notify(`Deleted ${active.id}.`, 'info');
                close();
              }}
            >
              Delete
            </button>
          </>
        }
      >
        <p style={{ color: 'var(--ink-700)' }}>Delete order <strong>{active?.id}</strong>?</p>
      </Modal>
    </div>
  );
}
