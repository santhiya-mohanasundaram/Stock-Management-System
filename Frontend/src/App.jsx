import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';
import ProtectedRoute from './components/ProtectedRoute';
import ToastContainer from './components/ToastContainer';
import { useInventoryStore } from './hooks/useInventoryStore';
import { useToast } from './hooks/useToast';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Categories from './pages/Categories';
import Suppliers from './pages/Suppliers';
import PurchaseOrders from './pages/PurchaseOrders';
import StockInward from './pages/StockInward';
import StockOutward from './pages/StockOutward';
import LowStockAlerts from './pages/LowStockAlerts';
import PurchaseReports from './pages/PurchaseReports';

export default function App() {
  const store = useInventoryStore();
  const { toasts, pushToast, removeToast } = useToast();

  const handleLogout = () => {
    store.logout();
    pushToast('You have been signed out of StockPilot.', 'info');
  };

  const guard = (page) => (
    <ProtectedRoute isAuthenticated={store.isAuthenticated}>
      <AppLayout store={store} onLogout={handleLogout}>
        {page}
      </AppLayout>
    </ProtectedRoute>
  );

  return (
    <>
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      <Routes>
        <Route
          path="/login"
          element={
            store.isAuthenticated ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <Login onLogin={store.login} notify={pushToast} />
            )
          }
        />

        <Route
          path="/dashboard"
          element={guard(
            <Dashboard
              products={store.products}
              categories={store.categories}
              suppliers={store.suppliers}
              purchaseOrders={store.purchaseOrders}
              stockInward={store.stockInward}
              stockOutward={store.stockOutward}
              lowStockItems={store.lowStockItems}
            />
          )}
        />

        <Route
          path="/products"
          element={guard(
            <Products
              products={store.products}
              setProducts={store.setProducts}
              categories={store.categories}
              notify={pushToast}
            />
          )}
        />

        <Route
          path="/categories"
          element={guard(
            <Categories
              categories={store.categories}
              setCategories={store.setCategories}
              products={store.products}
              setProducts={store.setProducts}
              notify={pushToast}
            />
          )}
        />

        <Route
          path="/suppliers"
          element={guard(
            <Suppliers
              suppliers={store.suppliers}
              setSuppliers={store.setSuppliers}
              notify={pushToast}
            />
          )}
        />

        <Route
          path="/purchase-orders"
          element={guard(
            <PurchaseOrders
              purchaseOrders={store.purchaseOrders}
              setPurchaseOrders={store.setPurchaseOrders}
              products={store.products}
              setProducts={store.setProducts}
              suppliers={store.suppliers}
              stockInward={store.stockInward}
              setStockInward={store.setStockInward}
              notify={pushToast}
            />
          )}
        />

        <Route
          path="/stock-inward"
          element={guard(
            <StockInward
              stockInward={store.stockInward}
              setStockInward={store.setStockInward}
              products={store.products}
              setProducts={store.setProducts}
              suppliers={store.suppliers}
              notify={pushToast}
            />
          )}
        />

        <Route
          path="/stock-outward"
          element={guard(
            <StockOutward
              stockOutward={store.stockOutward}
              setStockOutward={store.setStockOutward}
              products={store.products}
              setProducts={store.setProducts}
              notify={pushToast}
            />
          )}
        />

        <Route
          path="/low-stock"
          element={guard(
            <LowStockAlerts
              products={store.products}
              lowStockItems={store.lowStockItems}
            />
          )}
        />

        <Route
          path="/reports"
          element={guard(
            <PurchaseReports
              purchaseOrders={store.purchaseOrders}
              notify={pushToast}
            />
          )}
        />

        <Route
          path="/"
          element={<Navigate to={store.isAuthenticated ? '/dashboard' : '/login'} replace />}
        />
        <Route
          path="*"
          element={<Navigate to={store.isAuthenticated ? '/dashboard' : '/login'} replace />}
        />
      </Routes>
    </>
  );
}
