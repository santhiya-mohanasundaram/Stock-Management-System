# StockPilot — Inventory & Stock Management System

A modern, responsive **React + Vite** frontend web application for managing products, categories, suppliers, purchase orders, stock inward/outward movements, low-stock alerts, and purchase analytics.

> **Frontend Only:** All data is seeded locally and persisted in browser `localStorage`. No backend server, database, or REST API is required.

---

## 1. Project Overview

StockPilot provides a clean SaaS-style operations dashboard designed for inventory teams to monitor stock levels in real time, execute supplier purchase orders, prevent negative inventory, and export analytical reports as CSV files.

## 2. Project Objectives

- Centralize product, category, and supplier records in one interface.
- Enforce safe stock movement rules (no duplicate PO receiving, no negative stock).
- Provide real-time visibility into inventory health through interactive charts.
- Persist all changes reliably inside browser `localStorage`.
- Deliver a responsive layout across desktop, tablet, and mobile devices.

## 3. Features

- Admin Login with validation, show/hide password toggle, quick demo login, and protected routes.
- Global top-bar search across products, SKUs, suppliers, and purchase orders.
- Notification bell popover with live low-stock / out-of-stock alerts.
- Collapsible deep navy sidebar with persisted collapse state and mobile drawer.
- Full CRUD workflows with modal forms and delete confirmations.
- Multi-item Purchase Order workflow (Pending, Approved, Received, Cancelled).
- Automatic stock inward logging when a purchase order is received.
- Negative-stock prevention on Stock Outward transactions.
- Date-filtered Product-wise and Supplier-wise Purchase Reports with CSV export.

## 4. Technologies Used

- **React 18** + **Vite 6**
- **JavaScript (ES Modules)**, **HTML5**, **CSS3**
- **React Router DOM v6**
- **Recharts**
- **Lucide React**
- **localStorage** (client-side persistence)
- **Git & GitHub**

## 5. Project Structure

```text
Stock-Management-System/
├── Frontend/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── BrandMark.jsx
│   │   │   ├── DataTable.jsx
│   │   │   ├── KpiCard.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── ToastContainer.jsx
│   │   │   └── Topbar.jsx
│   │   ├── data/
│   │   │   └── seedData.js
│   │   ├── hooks/
│   │   │   ├── useInventoryStore.js
│   │   │   └── useToast.js
│   │   ├── layouts/
│   │   │   └── AppLayout.jsx
│   │   ├── pages/
│   │   │   ├── Categories.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── LowStockAlerts.jsx
│   │   │   ├── Products.jsx
│   │   │   ├── PurchaseOrders.jsx
│   │   │   ├── PurchaseReports.jsx
│   │   │   ├── StockInward.jsx
│   │   │   ├── StockOutward.jsx
│   │   │   └── Suppliers.jsx
│   │   ├── styles/
│   │   │   ├── components.css
│   │   │   ├── pages.css
│   │   │   └── theme.css
│   │   ├── utils/
│   │   │   ├── helpers.js
│   │   │   └── storage.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── README.md
└── README.md
```

## 6. Module Descriptions

1. **Admin Login (`/login`)** — Demo authentication with email/password validation and password visibility toggle.
2. **Dashboard (`/dashboard`)** — KPI overview, Monthly Purchase Trends area chart, PO Status donut chart, Stock by Category bar chart, and recent movements feed.
3. **Products (`/products`)** — Product CRUD, duplicate SKU check, category & stock status filters, and stock meters.
4. **Categories (`/categories`)** — Category CRUD with linked product counts and search.
5. **Suppliers (`/suppliers`)** — Vendor CRUD with contact details, email validation, and search.
6. **Purchase Orders (`/purchase-orders`)** — Multi-item PO builder, approve/cancel/receive actions, and one-time receive stock protection.
7. **Stock Inward (`/stock-inward`)** — Incoming stock entries with search, date filter, and live stock preview.
8. **Stock Outward (`/stock-outward`)** — Outgoing stock entries with strict negative-stock prevention.
9. **Low Stock Alerts (`/low-stock`)** — Highlights low/out-of-stock SKUs with a direct PO creation shortcut.
10. **Purchase Reports (`/reports`)** — Summary KPIs, date range filter, product/supplier tabs, spend chart, and CSV export.

## 7. Installation

```bash
git clone https://github.com/santhiya-mohanasundaram/Stock-Management-System.git
cd Stock-Management-System/Frontend
```

## 8. Dependency Installation

```bash
npm install
```

## 9. How to Run

Start the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## 10. Demo Login

- **Email:** `admin@gmail.com`
- **Password:** `admin123`

## 11. Screenshots

Add application screenshots inside a `docs/screenshots/` folder after running the app locally:

- Login Screen
- Dashboard Overview
- Product Management
- Purchase Orders
- Purchase Reports & CSV Export

## 12. Git Workflow

All features are developed across 20 dedicated feature branches branched from `main`, each containing one meaningful commit and targeting `main` via its own Pull Request.

## 13. Branch and PR Contribution Summary

| # | Branch | PR Title |
| - | --- | --- |
| 01 | `feature/project-setup` | PR 01 - Initialize React Frontend Project |
| 02 | `feature/global-design` | PR 02 - Implement Global UI Design System |
| 03 | `feature/admin-login` | PR 03 - Add Admin Login Interface |
| 04 | `feature/sidebar-navigation` | PR 04 - Add Responsive Sidebar Navigation |
| 05 | `feature/header-layout` | PR 05 - Add Dashboard Header and Layout |
| 06 | `feature/dashboard-statistics` | PR 06 - Add Dashboard Statistics Cards |
| 07 | `feature/dashboard-charts` | PR 07 - Implement Dashboard Analytics Charts |
| 08 | `feature/product-management` | PR 08 - Add Product Management Module |
| 09 | `feature/category-management` | PR 09 - Add Category Management Module |
| 10 | `feature/supplier-management` | PR 10 - Add Supplier Management Module |
| 11 | `feature/purchase-orders` | PR 11 - Add Purchase Order Module |
| 12 | `feature/stock-inward` | PR 12 - Add Stock Inward Module |
| 13 | `feature/stock-outward` | PR 13 - Add Stock Outward Module |
| 14 | `feature/low-stock-alerts` | PR 14 - Add Low Stock Alerts Module |
| 15 | `feature/purchase-reports` | PR 15 - Add Purchase Reports Module |
| 16 | `feature/local-storage` | PR 16 - Add Local Storage Data Persistence |
| 17 | `feature-search-filters` | PR 17 - Improve Search and Filtering |
| 18 | `feature-validation-toasts` | PR 18 - Add Form Validation and Toast Notifications |
| 19 | `feature-responsive-polish` | PR 19 - Improve Responsive UI Across Modules |
| 20 | `feature-documentation-final` | PR 20 - Add Project Documentation and Final Improvements |

## 14. Future Enhancements

- Connect frontend services to a REST API backend (Axios-ready architecture).
- Multi-warehouse stock transfers and batch/expiry tracking.
- Role-based access control and audit logs.
- Automated barcode / QR scanning support.
