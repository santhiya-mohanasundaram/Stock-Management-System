import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowDownToLine,
  ArrowRight,
  ArrowUpFromLine,
  Boxes,
  Package,
  ShoppingCart,
  Tags,
  Truck
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import KpiCard from '../components/KpiCard';
import { formatCurrency, formatDate, formatNumber } from '../utils/helpers';

const PALETTE = ['#7c3aed', '#3b82f6', '#6366f1', '#0ea5e9', '#10b981', '#f59e0b'];

export default function Dashboard({
  products,
  categories,
  suppliers,
  purchaseOrders,
  stockInward,
  stockOutward,
  lowStockItems
}) {
  const metrics = useMemo(() => {
    const totalUnits = products.reduce((sum, p) => sum + (Number(p.quantity) || 0), 0);
    const totalValue = products.reduce(
      (sum, p) => sum + (Number(p.quantity) || 0) * (Number(p.unitPrice) || 0),
      0
    );
    const pendingPOs = purchaseOrders.filter((po) => po.status === 'Pending').length;
    return { totalUnits, totalValue, pendingPOs };
  }, [products, purchaseOrders]);

  const categoryStock = useMemo(() => {
    const map = {};
    categories.forEach((c) => {
      map[c.name] = 0;
    });
    products.forEach((p) => {
      map[p.category] = (map[p.category] || 0) + (Number(p.quantity) || 0);
    });
    return Object.entries(map).map(([name, qty]) => ({
      short: name.length > 13 ? name.slice(0, 12) + '…' : name,
      name,
      qty
    }));
  }, [categories, products]);

  const monthlyTrends = useMemo(() => {
    const map = {};
    purchaseOrders.forEach((po) => {
      if (!po.orderDate || po.status === 'Cancelled') return;
      const key = po.orderDate.slice(0, 7);
      const label = new Date(key + '-01T00:00:00').toLocaleDateString('en-US', {
        month: 'short',
        year: '2-digit'
      });
      if (!map[key]) map[key] = { key, label, spend: 0, count: 0 };
      map[key].spend += Number(po.totalAmount) || 0;
      map[key].count += 1;
    });
    return Object.values(map).sort((a, b) => a.key.localeCompare(b.key));
  }, [purchaseOrders]);

  const statusData = useMemo(() => {
    const counts = { Pending: 0, Approved: 0, Received: 0, Cancelled: 0 };
    purchaseOrders.forEach((po) => {
      counts[po.status] = (counts[po.status] || 0) + 1;
    });
    return Object.entries(counts)
      .filter(([, value]) => value > 0)
      .map(([name, value]) => ({ name, value }));
  }, [purchaseOrders]);

  const recentFeed = useMemo(() => {
    const inItems = stockInward.map((i) => ({
      id: `in-${i.id}`,
      kind: 'in',
      title: i.productName,
      sub: `${i.supplierName} • ${i.referenceNo}`,
      qty: i.quantity,
      date: i.date
    }));
    const outItems = stockOutward.map((o) => ({
      id: `out-${o.id}`,
      kind: 'out',
      title: o.productName,
      sub: o.reason,
      qty: o.quantity,
      date: o.date
    }));
    return [...inItems, ...outItems]
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
      .slice(0, 6);
  }, [stockInward, stockOutward]);

  return (
    <div>
      <section className="dash-hero">
        <div className="dash-hero-text">
          <div className="dash-hero-eyebrow">StockPilot Command Center</div>
          <h2>Inventory valued at {formatCurrency(metrics.totalValue)}</h2>
          <p>
            Tracking <strong>{formatNumber(metrics.totalUnits)}</strong> units across{' '}
            {products.length} products and {suppliers.length} verified suppliers.
          </p>
        </div>
        <div className="dash-hero-actions">
          <Link to="/purchase-orders" className="btn btn-primary">
            <ShoppingCart size={16} /> Create Purchase Order
          </Link>
          <Link to="/stock-inward" className="btn btn-ghost-light">
            <ArrowDownToLine size={16} /> Stock Inward
          </Link>
        </div>
      </section>

      {lowStockItems.length > 0 && (
        <div className="alert-strip">
          <div className="alert-strip-left">
            <div className="alert-strip-icon">
              <AlertTriangle size={20} />
            </div>
            <div>
              <h4>{lowStockItems.length} product(s) need restocking</h4>
              <p>Reorder items below minimum thresholds to prevent fulfillment delays.</p>
            </div>
          </div>
          <Link to="/low-stock" className="btn btn-danger btn-sm">
            Review Alerts <ArrowRight size={14} />
          </Link>
        </div>
      )}

      <div className="kpi-grid">
        <KpiCard
          label="Total Products"
          value={formatNumber(products.length)}
          sub="Active SKUs in catalog"
          icon={Package}
          tone="blue"
        />
        <KpiCard
          label="Total Categories"
          value={formatNumber(categories.length)}
          sub="Structured groups"
          icon={Tags}
          tone="purple"
        />
        <KpiCard
          label="Total Suppliers"
          value={formatNumber(suppliers.length)}
          sub="Active sourcing partners"
          icon={Truck}
          tone="navy"
        />
        <KpiCard
          label="Total Stock Quantity"
          value={formatNumber(metrics.totalUnits)}
          sub={formatCurrency(metrics.totalValue) + ' inventory value'}
          icon={Boxes}
          tone="green"
        />
        <KpiCard
          label="Low Stock Products"
          value={formatNumber(lowStockItems.length)}
          sub="At or below min level"
          icon={AlertTriangle}
          tone="red"
        />
        <KpiCard
          label="Pending Purchase Orders"
          value={formatNumber(metrics.pendingPOs)}
          sub="Awaiting approval / receipt"
          icon={ShoppingCart}
          tone="amber"
        />
      </div>

      <div className="bento-2">
        <div className="sp-card">
          <div className="sp-card-header">
            <div>
              <h3 className="sp-card-title">Monthly Purchase Trends</h3>
              <p className="sp-card-sub">Active purchase spend over time (excluding cancelled)</p>
            </div>
          </div>
          <div className="sp-card-body">
            <div className="chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyTrends} margin={{ top: 10, right: 16, left: 0, bottom: 4 }}>
                  <defs>
                    <linearGradient id="spArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e9f2" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: '#5c6b86', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis
                    tick={{ fill: '#5c6b86', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `$${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const d = payload[0].payload;
                      return (
                        <div className="sp-tooltip">
                          <strong>{d.label}</strong>
                          <div>Spend: {formatCurrency(d.spend)}</div>
                          <div>Orders: {d.count}</div>
                        </div>
                      );
                    }}
                  />
                  <Area type="monotone" dataKey="spend" stroke="#7c3aed" strokeWidth={3} fill="url(#spArea)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="sp-card">
          <div className="sp-card-header">
            <div>
              <h3 className="sp-card-title">Purchase Order Status</h3>
              <p className="sp-card-sub">Breakdown across {purchaseOrders.length} total POs</p>
            </div>
          </div>
          <div className="sp-card-body">
            <div className="chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="48%"
                    innerRadius={64}
                    outerRadius={96}
                    paddingAngle={4}
                  >
                    {statusData.map((entry, idx) => (
                      <Cell
                        key={entry.name}
                        fill={
                          entry.name === 'Received'
                            ? '#059669'
                            : entry.name === 'Approved'
                            ? '#3b82f6'
                            : entry.name === 'Pending'
                            ? '#d97706'
                            : entry.name === 'Cancelled'
                            ? '#dc2626'
                            : PALETTE[idx % PALETTE.length]
                        }
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const d = payload[0];
                      return (
                        <div className="sp-tooltip">
                          <strong>{d.name}</strong>
                          <div>{d.value} order(s)</div>
                        </div>
                      );
                    }}
                  />
                  <Legend verticalAlign="bottom" iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <div className="bento-2-even">
        <div className="sp-card">
          <div className="sp-card-header">
            <div>
              <h3 className="sp-card-title">Stock by Category</h3>
              <p className="sp-card-sub">On-hand units distributed by category</p>
            </div>
          </div>
          <div className="sp-card-body">
            <div className="chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryStock} margin={{ top: 10, right: 12, left: -14, bottom: 6 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e9f2" vertical={false} />
                  <XAxis dataKey="short" tick={{ fill: '#5c6b86', fontSize: 11.5 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#5c6b86', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    cursor={{ fill: '#f2f5fa' }}
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const d = payload[0].payload;
                      return (
                        <div className="sp-tooltip">
                          <strong>{d.name}</strong>
                          <div>{formatNumber(d.qty)} units available</div>
                        </div>
                      );
                    }}
                  />
                  <Bar dataKey="qty" radius={[9, 9, 0, 0]} maxBarSize={46}>
                    {categoryStock.map((_, idx) => (
                      <Cell key={idx} fill={PALETTE[idx % PALETTE.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="sp-card">
          <div className="sp-card-header">
            <div>
              <h3 className="sp-card-title">Recent Stock Movements</h3>
              <p className="sp-card-sub">Latest inward & outward activity</p>
            </div>
            <Link to="/stock-inward" className="btn btn-secondary btn-sm">
              View All
            </Link>
          </div>
          <div className="sp-card-body">
            <div className="feed-list">
              {recentFeed.map((item) => (
                <div key={item.id} className="feed-row">
                  <div className={`feed-icon ${item.kind}`}>
                    {item.kind === 'in' ? (
                      <ArrowDownToLine size={17} />
                    ) : (
                      <ArrowUpFromLine size={17} />
                    )}
                  </div>
                  <div className="feed-info">
                    <div className="feed-title">{item.title}</div>
                    <div className="feed-sub">
                      {item.sub} &bull; {formatDate(item.date)}
                    </div>
                  </div>
                  <span className={`feed-qty ${item.kind}`}>
                    {item.kind === 'in' ? '+' : '-'}
                    {item.qty}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
