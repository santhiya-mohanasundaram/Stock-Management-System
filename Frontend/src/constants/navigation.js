import {
  AlertTriangle,
  ArrowDownToLine,
  ArrowUpFromLine,
  BarChart3,
  LayoutDashboard,
  Package,
  ShoppingCart,
  Tags,
  Truck
} from 'lucide-react';

export const ROUTES = {
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  PRODUCTS: '/products',
  CATEGORIES: '/categories',
  SUPPLIERS: '/suppliers',
  PURCHASE_ORDERS: '/purchase-orders',
  STOCK_INWARD: '/stock-inward',
  STOCK_OUTWARD: '/stock-outward',
  LOW_STOCK: '/low-stock',
  REPORTS: '/reports'
};

export const NAV_SECTIONS = [
  {
    label: 'Workspace',
    links: [{ to: ROUTES.DASHBOARD, title: 'Dashboard', icon: LayoutDashboard }]
  },
  {
    label: 'Inventory',
    links: [
      { to: ROUTES.PRODUCTS, title: 'Products', icon: Package },
      { to: ROUTES.CATEGORIES, title: 'Categories', icon: Tags },
      { to: ROUTES.SUPPLIERS, title: 'Suppliers', icon: Truck },
      { to: ROUTES.LOW_STOCK, title: 'Low Stock Alerts', icon: AlertTriangle, badge: 'lowStock' }
    ]
  },
  {
    label: 'Operations',
    links: [
      { to: ROUTES.PURCHASE_ORDERS, title: 'Purchase Orders', icon: ShoppingCart },
      { to: ROUTES.STOCK_INWARD, title: 'Stock Inward', icon: ArrowDownToLine },
      { to: ROUTES.STOCK_OUTWARD, title: 'Stock Outward', icon: ArrowUpFromLine }
    ]
  },
  {
    label: 'Insights',
    links: [{ to: ROUTES.REPORTS, title: 'Purchase Reports', icon: BarChart3 }]
  }
];

export const PAGE_META = {
  [ROUTES.DASHBOARD]: { title: 'Dashboard', sub: 'Live inventory analytics & health overview' },
  [ROUTES.PRODUCTS]: { title: 'Products', sub: 'Manage SKUs, pricing, and stock thresholds' },
  [ROUTES.CATEGORIES]: { title: 'Categories', sub: 'Organize catalog into structured groups' },
  [ROUTES.SUPPLIERS]: { title: 'Suppliers', sub: 'Vendor directory and contact records' },
  [ROUTES.PURCHASE_ORDERS]: { title: 'Purchase Orders', sub: 'Create, approve, and receive supplier POs' },
  [ROUTES.STOCK_INWARD]: { title: 'Stock Inward', sub: 'Log incoming shipments and boost inventory' },
  [ROUTES.STOCK_OUTWARD]: { title: 'Stock Outward', sub: 'Issue stock with zero-negative protection' },
  [ROUTES.LOW_STOCK]: { title: 'Low Stock Alerts', sub: 'Actionable reorder warnings and PO shortcuts' },
  [ROUTES.REPORTS]: { title: 'Purchase Reports', sub: 'Date-filtered spend insights & CSV export' }
};
