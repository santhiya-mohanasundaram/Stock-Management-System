import { NavLink } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowDownToLine,
  ArrowUpFromLine,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Package,
  ShoppingCart,
  Tags,
  Truck,
  X
} from 'lucide-react';
import BrandMark from './BrandMark';

const sections = [
  {
    label: 'Workspace',
    links: [{ to: '/dashboard', title: 'Dashboard', icon: LayoutDashboard }]
  },
  {
    label: 'Inventory',
    links: [
      { to: '/products', title: 'Products', icon: Package },
      { to: '/categories', title: 'Categories', icon: Tags },
      { to: '/suppliers', title: 'Suppliers', icon: Truck },
      { to: '/low-stock', title: 'Low Stock Alerts', icon: AlertTriangle, badge: 'lowStock' }
    ]
  },
  {
    label: 'Operations',
    links: [
      { to: '/purchase-orders', title: 'Purchase Orders', icon: ShoppingCart },
      { to: '/stock-inward', title: 'Stock Inward', icon: ArrowDownToLine },
      { to: '/stock-outward', title: 'Stock Outward', icon: ArrowUpFromLine }
    ]
  },
  {
    label: 'Insights',
    links: [{ to: '/reports', title: 'Purchase Reports', icon: BarChart3 }]
  }
];

export default function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  lowStockCount,
  onLogout
}) {
  return (
    <>
      <div
        className={`sp-sidebar-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />
      <aside className={`sp-sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="sp-sidebar-top">
          <NavLink to="/dashboard" className="sp-brand" onClick={onCloseMobile}>
            <span className="sp-brand-icon">
              <BrandMark size={22} />
            </span>
            {!collapsed && (
              <span className="sp-brand-text">
                <span className="sp-brand-name">StockPilot</span>
                <span className="sp-brand-tag">Smart Inventory</span>
              </span>
            )}
          </NavLink>

          {!collapsed && (
            <button
              type="button"
              className="sp-collapse-btn"
              onClick={onToggleCollapse}
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
            >
              <ChevronLeft size={16} />
            </button>
          )}

          <button
            type="button"
            className="sp-mobile-close"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sp-nav" aria-label="Sidebar Navigation">
          {sections.map((section) => (
            <div key={section.label}>
              <div className="sp-nav-group-title">{collapsed ? '•••' : section.label}</div>
              {section.links.map((link) => {
                const Icon = link.icon;
                const count = link.badge === 'lowStock' ? lowStockCount : 0;
                return (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    onClick={onCloseMobile}
                    title={collapsed ? link.title : undefined}
                    className={({ isActive }) => `sp-nav-link ${isActive ? 'active' : ''}`}
                  >
                    <Icon size={19} />
                    {!collapsed && <span>{link.title}</span>}
                    {!collapsed && count > 0 && <span className="sp-nav-badge">{count}</span>}
                    {collapsed && count > 0 && <span className="sp-nav-dot" />}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sp-sidebar-bottom">
          {collapsed && (
            <div className="sp-sidebar-expand-row">
              <button
                type="button"
                className="sp-collapse-btn"
                onClick={onToggleCollapse}
                title="Expand sidebar"
                aria-label="Expand sidebar"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}

          <button
            type="button"
            className="sp-logout-btn"
            onClick={onLogout}
            title={collapsed ? 'Sign Out' : undefined}
          >
            <LogOut size={16} />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
