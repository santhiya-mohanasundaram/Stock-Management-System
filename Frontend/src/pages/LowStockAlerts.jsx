import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Search, ShoppingCart } from 'lucide-react';
import DataTable from '../components/DataTable';
import KpiCard from '../components/KpiCard';
import { getStockMeta } from '../utils/helpers';

export default function LowStockAlerts({ products, lowStockItems }) {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [type, setType] = useState('All');

  const outCount = useMemo(() => lowStockItems.filter((p) => p.quantity === 0).length, [lowStockItems]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return lowStockItems.filter((p) => {
      const okType = type === 'All' || getStockMeta(p.quantity, p.minStockLevel).key === type;
      const okQ = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
      return okType && okQ;
    });
  }, [lowStockItems, search, type]);

  const columns = [
    {
      key: 'name',
      label: 'Product',
      render: (r) => (
        <div>
          <div className="cell-title">{r.name}</div>
          <div className="cell-desc">{r.category}</div>
        </div>
      )
    },
    { key: 'sku', label: 'SKU', render: (r) => <span className="mono-tag">{r.sku}</span> },
    {
      key: 'quantity',
      label: 'Available',
      render: (r) => (
        <strong style={{ color: r.quantity === 0 ? 'var(--rose-600)' : 'var(--amber-600)' }}>
          {r.quantity} units
        </strong>
      )
    },
    { key: 'minStockLevel', label: 'Min Level', render: (r) => `${r.minStockLevel} units` },
    {
      key: 'status',
      label: 'Status',
      render: (r) => {
        const meta = getStockMeta(r.quantity, r.minStockLevel);
        return <span className={`pill pill-${meta.pill}`}>{meta.label}</span>;
      }
    },
    {
      key: 'action',
      label: 'Reorder',
      render: (r) => (
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => navigate('/purchase-orders', { state: { preselectProductId: r.id } })}
        >
          <ShoppingCart size={13} /> Create PO
        </button>
      )
    }
  ];

  return (
    <div>
      <div className="page-head">
        <div>
          <h2>Low Stock Alerts</h2>
          <p>Automated reorder alerts updated in real time</p>
        </div>
      </div>

      <div className="kpi-grid">
        <KpiCard label="Total Alerts" value={lowStockItems.length} sub="Needs restock action" icon={AlertTriangle} tone="red" />
        <KpiCard label="Out of Stock" value={outCount} sub="Zero units remaining" icon={AlertTriangle} tone="amber" />
        <KpiCard label="Healthy Stock" value={Math.max(0, products.length - lowStockItems.length)} sub="Above minimum threshold" icon={CheckCircle2} tone="green" />
      </div>

      <div className="sp-card">
        <div className="sp-card-header">
          <div className="toolbar">
            <div className="toolbar-left">
              <div className="table-search">
                <Search size={15} />
                <input type="text" placeholder="Search low stock items..." value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <select className="ctrl-select" aria-label="Filter alert severity" value={type} onChange={(e) => setType(e.target.value)}>
                <option value="All">All Alerts</option>
                <option value="out">Out of Stock</option>
                <option value="low">Low Stock</option>
              </select>
              {(search || type !== 'All') && (
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setSearch(''); setType('All'); }}>
                  Reset Filters
                </button>
              )}
            </div>
          </div>
        </div>
        <DataTable
          columns={columns}
          rows={filtered}
          rowClassName={(r) => (r.quantity === 0 ? 'row-alert-red' : 'row-alert-amber')}
          emptyTitle="All stock levels are healthy"
          emptyText="No products are currently at or below their minimum stock level."
        />
      </div>
    </div>
  );
}
