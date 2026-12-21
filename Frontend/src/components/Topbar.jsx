import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingCart
} from 'lucide-react';

const pageMeta = {
  '/dashboard': { title: 'Dashboard', sub: 'Live inventory analytics & health overview' },
  '/products': { title: 'Products', sub: 'Manage SKUs, pricing, and stock thresholds' },
  '/categories': { title: 'Categories', sub: 'Organize catalog into structured groups' },
  '/suppliers': { title: 'Suppliers', sub: 'Vendor directory and contact records' },
  '/purchase-orders': { title: 'Purchase Orders', sub: 'Create, approve, and receive supplier POs' },
  '/stock-inward': { title: 'Stock Inward', sub: 'Log incoming shipments and boost inventory' },
  '/stock-outward': { title: 'Stock Outward', sub: 'Issue stock with zero-negative protection' },
  '/low-stock': { title: 'Low Stock Alerts', sub: 'Actionable reorder warnings and PO shortcuts' },
  '/reports': { title: 'Purchase Reports', sub: 'Date-filtered spend insights & CSV export' }
};

export default function Topbar({
  onOpenMobile,
  user,
  onLogout,
  products,
  suppliers,
  purchaseOrders,
  lowStockItems
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const meta = pageMeta[location.pathname] || { title: 'StockPilot', sub: 'Smart Stock Management' };

  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchRef = useRef(null);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const onOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { products: [], suppliers: [], orders: [] };
    return {
      products: products
        .filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q))
        .slice(0, 4),
      suppliers: suppliers
        .filter((s) => s.name.toLowerCase().includes(q) || s.contactPerson.toLowerCase().includes(q))
        .slice(0, 3),
      orders: purchaseOrders
        .filter((o) => o.id.toLowerCase().includes(q) || o.supplierName.toLowerCase().includes(q))
        .slice(0, 3)
    };
  }, [query, products, suppliers, purchaseOrders]);

  const totalHits =
    searchResults.products.length + searchResults.suppliers.length + searchResults.orders.length;

  const go = (path, state) => {
    setSearchOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
    setQuery('');
    navigate(path, state ? { state } : undefined);
  };

  return (
    <header className="sp-topbar">
      <div className="sp-topbar-left">
        <button
          type="button"
          className="sp-hamburger"
          onClick={onOpenMobile}
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>
        <div>
          <div className="sp-topbar-title">{meta.title}</div>
          <div className="sp-topbar-sub">{meta.sub}</div>
        </div>
      </div>

      {/* Global Search Bar */}
      <div className="sp-global-search" ref={searchRef}>
        <Search size={16} className="sp-global-search-icon" />
        <input
          type="text"
          className="sp-global-search-input"
          placeholder="Search products, SKUs, suppliers, POs..."
          value={query}
          onFocus={() => setSearchOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setSearchOpen(true);
          }}
        />
        {searchOpen && query.trim() && (
          <div className="sp-search-dropdown">
            {totalHits === 0 ? (
              <div className="sp-search-empty">No matches for "{query.trim()}"</div>
            ) : (
              <>
                {searchResults.products.length > 0 && (
                  <div className="sp-search-section">
                    <div className="sp-search-section-label">Products</div>
                    {searchResults.products.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className="sp-search-result"
                        onClick={() => go('/products')}
                      >
                        <div>
                          <div className="sp-search-result-title">{p.name}</div>
                          <div className="sp-search-result-sub">SKU: {p.sku}</div>
                        </div>
                        <span className="mono-tag">{p.quantity} qty</span>
                      </button>
                    ))}
                  </div>
                )}
                {searchResults.suppliers.length > 0 && (
                  <div className="sp-search-section">
                    <div className="sp-search-section-label">Suppliers</div>
                    {searchResults.suppliers.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        className="sp-search-result"
                        onClick={() => go('/suppliers')}
                      >
                        <div>
                          <div className="sp-search-result-title">{s.name}</div>
                          <div className="sp-search-result-sub">{s.contactPerson}</div>
                        </div>
                        <span className="pill pill-blue">Vendor</span>
                      </button>
                    ))}
                  </div>
                )}
                {searchResults.orders.length > 0 && (
                  <div className="sp-search-section">
                    <div className="sp-search-section-label">Purchase Orders</div>
                    {searchResults.orders.map((o) => (
                      <button
                        key={o.id}
                        type="button"
                        className="sp-search-result"
                        onClick={() => go('/purchase-orders')}
                      >
                        <div>
                          <div className="sp-search-result-title">{o.id}</div>
                          <div className="sp-search-result-sub">{o.supplierName}</div>
                        </div>
                        <span className="pill pill-purple">{o.status}</span>
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* Right Action Cluster */}
      <div className="sp-topbar-right">
        {/* Notifications Popover */}
        <div className="sp-popover-anchor" ref={notifRef}>
          <button
            type="button"
            className="sp-top-icon-btn"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            aria-label="Notifications"
          >
            <Bell size={18} />
            {lowStockItems.length > 0 && (
              <span className="sp-badge-count">{lowStockItems.length}</span>
            )}
          </button>

          {notifOpen && (
            <div className="sp-popover">
              <div className="sp-popover-head">
                <span>Stock Alerts</span>
                <span className="pill pill-red">{lowStockItems.length} active</span>
              </div>
              <div className="sp-popover-list">
                {lowStockItems.length === 0 ? (
                  <div className="sp-search-empty">All inventory levels are healthy!</div>
                ) : (
                  lowStockItems.slice(0, 6).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="sp-notif-item"
                      onClick={() => go('/purchase-orders', { preselectProductId: item.id })}
                    >
                      <span
                        className={`sp-notif-dot ${item.quantity === 0 ? 'danger' : 'warning'}`}
                      />
                      <div>
                        <div className="sp-search-result-title">{item.name}</div>
                        <div className="sp-search-result-sub">
                          {item.quantity === 0
                            ? 'Out of stock — click to create PO'
                            : `Only ${item.quantity} left (min ${item.minStockLevel})`}
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>
              <div className="sp-popover-foot">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ width: '100%' }}
                  onClick={() => go('/low-stock')}
                >
                  <AlertTriangle size={14} /> View All Low Stock Alerts
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div className="sp-popover-anchor" ref={profileRef}>
          <button
            type="button"
            className="sp-profile-btn"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
          >
            <span className="sp-avatar">{(user?.name || 'SP').slice(0, 2).toUpperCase()}</span>
            <span className="sp-profile-meta">
              <div className="sp-profile-name">{user?.name || 'Admin'}</div>
              <div className="sp-profile-role">Administrator</div>
            </span>
            <ChevronDown size={15} color="#64748b" />
          </button>

          {profileOpen && (
            <div className="sp-popover profile-menu">
              <div className="sp-popover-head" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}>
                <span>{user?.name || 'StockPilot Admin'}</span>
                <span style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--ink-500)' }}>
                  {user?.email || 'admin@gmail.com'}
                </span>
              </div>
              <div style={{ padding: 6 }}>
                <button type="button" className="sp-menu-item" onClick={() => go('/products')}>
                  <Package size={15} /> Manage Products
                </button>
                <button type="button" className="sp-menu-item" onClick={() => go('/purchase-orders')}>
                  <ShoppingCart size={15} /> Purchase Orders
                </button>
                <button type="button" className="sp-menu-item" onClick={() => go('/reports')}>
                  <BarChart3 size={15} /> Purchase Reports
                </button>
                <div style={{ height: 1, background: 'var(--border-subtle)', margin: '6px 4px' }} />
                <button
                  type="button"
                  className="sp-menu-item danger"
                  onClick={() => {
                    setProfileOpen(false);
                    onLogout();
                  }}
                >
                  <LogOut size={15} /> Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
