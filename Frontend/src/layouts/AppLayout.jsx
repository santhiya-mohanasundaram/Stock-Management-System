import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import { readJSON, STORAGE_KEYS, writeJSON } from '../utils/storage';

export default function AppLayout({ store, onLogout, children }) {
  const [collapsed, setCollapsed] = useState(() =>
    readJSON(STORAGE_KEYS.SIDEBAR_COLLAPSED, false)
  );
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    writeJSON(STORAGE_KEYS.SIDEBAR_COLLAPSED, collapsed);
  }, [collapsed]);

  return (
    <div className={`sp-shell ${collapsed ? 'is-collapsed' : ''}`}>
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        lowStockCount={store.lowStockItems.length}
        onLogout={onLogout}
      />

      <div className="sp-main">
        <Topbar
          onOpenMobile={() => setMobileOpen(true)}
          user={store.authUser}
          onLogout={onLogout}
          products={store.products}
          suppliers={store.suppliers}
          purchaseOrders={store.purchaseOrders}
          lowStockItems={store.lowStockItems}
        />
        <main className="sp-content">{children}</main>
      </div>
    </div>
  );
}
