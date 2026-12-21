export const STORAGE_KEYS = {
  AUTH: 'stockpilot_auth_v1',
  PRODUCTS: 'stockpilot_products_v1',
  CATEGORIES: 'stockpilot_categories_v1',
  SUPPLIERS: 'stockpilot_suppliers_v1',
  PURCHASE_ORDERS: 'stockpilot_purchase_orders_v1',
  STOCK_INWARD: 'stockpilot_stock_inward_v1',
  STOCK_OUTWARD: 'stockpilot_stock_outward_v1',
  SIDEBAR_COLLAPSED: 'stockpilot_sidebar_collapsed_v1'
};

export function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    console.error(`StockPilot storage read failed (${key}):`, err);
    return fallback;
  }
}

export function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`StockPilot storage write failed (${key}):`, err);
  }
}

export function removeKey(key) {
  try {
    localStorage.removeItem(key);
  } catch (err) {
    console.error(`StockPilot storage remove failed (${key}):`, err);
  }
}
