import { useMemo, useState } from 'react';
import { CheckCircle2, Clock, DollarSign, Download, ShoppingCart } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import DataTable from '../components/DataTable';
import KpiCard from '../components/KpiCard';
import { downloadCSV, formatCurrency, formatNumber } from '../utils/helpers';

const COLORS = ['#7c3aed', '#3b82f6', '#6366f1', '#0ea5e9', '#10b981', '#f59e0b'];

export default function PurchaseReports({ purchaseOrders, notify }) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [tab, setTab] = useState('product');

  const scoped = useMemo(
    () =>
      purchaseOrders.filter((po) => {
        if (startDate && po.orderDate < startDate) return false;
        if (endDate && po.orderDate > endDate) return false;
        return true;
      }),
    [purchaseOrders, startDate, endDate]
  );

  const kpis = useMemo(() => {
    const total = scoped.length;
    const pending = scoped.filter((p) => p.status === 'Pending').length;
    const completed = scoped.filter((p) => p.status === 'Received').length;
    const amount = scoped
      .filter((p) => p.status !== 'Cancelled')
      .reduce((s, p) => s + Number(p.totalAmount || 0), 0);
    return { total, pending, completed, amount };
  }, [scoped]);

  const byProduct = useMemo(() => {
    const map = {};
    scoped.forEach((po) => {
      if (po.status === 'Cancelled') return;
      po.items.forEach((i) => {
        if (!map[i.productId]) {
          map[i.productId] = { id: i.productId, name: i.productName, orders: 0, qty: 0, spend: 0 };
        }
        map[i.productId].orders += 1;
        map[i.productId].qty += Number(i.quantity || 0);
        map[i.productId].spend += Number(i.quantity || 0) * Number(i.unitPrice || 0);
      });
    });
    return Object.values(map).sort((a, b) => b.spend - a.spend);
  }, [scoped]);

  const bySupplier = useMemo(() => {
    const map = {};
    scoped.forEach((po) => {
      if (po.status === 'Cancelled') return;
      if (!map[po.supplierId]) {
        map[po.supplierId] = { id: po.supplierId, name: po.supplierName, orders: 0, received: 0, spend: 0 };
      }
      map[po.supplierId].orders += 1;
      if (po.status === 'Received') map[po.supplierId].received += 1;
      map[po.supplierId].spend += Number(po.totalAmount || 0);
    });
    return Object.values(map).sort((a, b) => b.spend - a.spend);
  }, [scoped]);

  const handleExport = () => {
    const dataset = tab === 'product' ? byProduct : bySupplier;
    if (!dataset.length) {
      notify('No data to export for the selected range.', 'warning');
      return;
    }
    if (tab === 'product') {
      downloadCSV(
        'stockpilot-product-report.csv',
        ['Product ID', 'Product Name', 'Orders', 'Total Qty', 'Total Spend'],
        byProduct.map((r) => [r.id, r.name, r.orders, r.qty, r.spend.toFixed(2)])
      );
    } else {
      downloadCSV(
        'stockpilot-supplier-report.csv',
        ['Supplier ID', 'Supplier Name', 'Total Orders', 'Received', 'Total Spend'],
        bySupplier.map((r) => [r.id, r.name, r.orders, r.received, r.spend.toFixed(2)])
      );
    }
    notify('CSV report downloaded successfully.', 'success');
  };

  const chartData = (tab === 'product' ? byProduct.slice(0, 8) : bySupplier).map((r) => ({
    label: r.name.length > 16 ? r.name.slice(0, 15) + '…' : r.name,
    name: r.name,
    spend: r.spend
  }));

  const prodCols = [
    { key: 'id', label: 'Product ID', render: (r) => <span className="mono-tag">{r.id}</span> },
    { key: 'name', label: 'Product Name', render: (r) => <span className="cell-title">{r.name}</span> },
    { key: 'orders', label: 'Orders' },
    { key: 'qty', label: 'Qty Purchased', render: (r) => `${formatNumber(r.qty)} units` },
    { key: 'spend', label: 'Total Spend', render: (r) => <strong>{formatCurrency(r.spend)}</strong> }
  ];

  const supCols = [
    { key: 'id', label: 'Supplier ID', render: (r) => <span className="mono-tag">{r.id}</span> },
    { key: 'name', label: 'Supplier Name', render: (r) => <span className="cell-title">{r.name}</span> },
    { key: 'orders', label: 'Total Orders' },
    { key: 'received', label: 'Completed', render: (r) => <span className="pill pill-green">{r.received}</span> },
    { key: 'spend', label: 'Total Spend', render: (r) => <strong>{formatCurrency(r.spend)}</strong> }
  ];

  return (
    <div>
      <div className="page-head">
        <div>
          <h2>Purchase Reports</h2>
          <p>Analyze procurement spend with date filters and one-click CSV export</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={handleExport}>
          <Download size={16} /> Export CSV
        </button>
      </div>

      <div className="sp-card" style={{ marginBottom: 20 }}>
        <div className="sp-card-body" style={{ padding: '14px 20px' }}>
          <div className="toolbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink-700)' }}>Date Range:</span>
              <input type="date" className="ctrl-date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              <span style={{ color: 'var(--ink-400)' }}>to</span>
              <input type="date" className="ctrl-date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              {(startDate || endDate) && (
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setStartDate(''); setEndDate(''); }}>
                  Reset
                </button>
              )}
            </div>
            <div className="seg-tabs">
              <button type="button" className={`seg-tab ${tab === 'product' ? 'active' : ''}`} onClick={() => setTab('product')}>
                Product-wise
              </button>
              <button type="button" className={`seg-tab ${tab === 'supplier' ? 'active' : ''}`} onClick={() => setTab('supplier')}>
                Supplier-wise
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="kpi-grid cols-4">
        <KpiCard label="Total Orders" value={formatNumber(kpis.total)} sub="In selected range" icon={ShoppingCart} tone="blue" />
        <KpiCard label="Pending Orders" value={formatNumber(kpis.pending)} sub="Awaiting action" icon={Clock} tone="amber" />
        <KpiCard label="Completed Orders" value={formatNumber(kpis.completed)} sub="Received & stocked" icon={CheckCircle2} tone="green" />
        <KpiCard label="Total Spend" value={formatCurrency(kpis.amount)} sub="Excl. cancelled POs" icon={DollarSign} tone="purple" />
      </div>

      <div className="sp-card" style={{ marginBottom: 20 }}>
        <div className="sp-card-header">
          <div>
            <h3 className="sp-card-title">{tab === 'product' ? 'Spend by Product' : 'Spend by Supplier'}</h3>
            <p className="sp-card-sub">Visual procurement distribution</p>
          </div>
        </div>
        <div className="sp-card-body">
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e9f2" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#5c6b86', fontSize: 11.5 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#5c6b86', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`} />
                <Tooltip
                  cursor={{ fill: '#f2f5fa' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const d = payload[0].payload;
                    return (
                      <div className="sp-tooltip">
                        <strong>{d.name}</strong>
                        <div>Total Spend: {formatCurrency(d.spend)}</div>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="spend" radius={[9, 9, 0, 0]} maxBarSize={52}>
                  {chartData.map((_, idx) => <Cell key={idx} fill={COLORS[idx % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="sp-card">
        <div className="sp-card-header">
          <h3 className="sp-card-title">{tab === 'product' ? 'Product-wise Purchase Table' : 'Supplier-wise Purchase Table'}</h3>
          <span className="pill pill-blue">{(tab === 'product' ? byProduct : bySupplier).length} records</span>
        </div>
        <DataTable
          columns={tab === 'product' ? prodCols : supCols}
          rows={tab === 'product' ? byProduct : bySupplier}
          emptyTitle="No purchase data in this date range"
          emptyText="Clear or widen the date range filter to view procurement reports."
        />
      </div>
    </div>
  );
}
