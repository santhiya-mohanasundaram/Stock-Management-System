# StockPilot — Smart Stock Management System

A modern, SaaS-style **React + Vite** frontend for smart inventory control, purchasing workflows, stock movement tracking, reorder alerts, and analytics.

> **Frontend Only:** All data is seeded locally and persisted in browser `localStorage`. No backend server, database, or REST API is required.

---

## Design System
- **Palette:** Deep Navy (`#0b1224`), Electric Purple (`#7c3aed`), Soft Blue (`#3b82f6`), White (`#ffffff`), Light Grey (`#f2f5fa`)
- **Typography:** Plus Jakarta Sans
- **Shell:** Collapsible sidebar (persisted in `localStorage`), responsive mobile drawer, global live search bar, notification popover for low-stock items, and profile dropdown menu.

---

## Demo Login Credentials
- **Email:** `admin@gmail.com`
- **Password:** `admin123`
- Or use **Quick Demo Login** on `/login`.

---

## Commands to Run
```bash
cd Frontend
npm install
npm run dev
```

Build for production:
```bash
npm run build
npm run preview
```

---

## Folder Structure
```text
Frontend/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── BrandMark.jsx
│   │   ├── DataTable.jsx
│   │   ├── KpiCard.jsx
│   │   ├── Modal.jsx
│   │   ├── ProtectedRoute.jsx
│   │   ├── Sidebar.jsx
│   │   ├── ToastContainer.jsx
│   │   └── Topbar.jsx
│   ├── data/
│   │   └── seedData.js
│   ├── hooks/
│   │   ├── useInventoryStore.js
│   │   └── useToast.js
│   ├── layouts/
│   │   └── AppLayout.jsx
│   ├── pages/
│   │   ├── Categories.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Login.jsx
│   │   ├── LowStockAlerts.jsx
│   │   ├── Products.jsx
│   │   ├── PurchaseOrders.jsx
│   │   ├── PurchaseReports.jsx
│   │   ├── StockInward.jsx
│   │   ├── StockOutward.jsx
│   │   └── Suppliers.jsx
│   ├── styles/
│   │   ├── components.css
│   │   ├── pages.css
│   │   └── theme.css
│   ├── utils/
│   │   ├── helpers.js
│   │   └── storage.js
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

---

## Pages & Capabilities
1. **Admin Login (`/login`)** — Demo auth, validation, show/hide password, quick demo login.
2. **Dashboard (`/dashboard`)** — Hero value banner, 6 KPI cards, Monthly Purchase Trends area chart, PO Status donut chart, Stock by Category bar chart, Recent Movements feed.
3. **Products (`/products`)** — Add/View/Edit/Delete, SKU duplicate validation, search, category & stock status filters, visual stock meters.
4. **Categories (`/categories`)** — Add/View/Edit/Delete, search, linked product counts.
5. **Suppliers (`/suppliers`)** — Add/View/Edit/Delete, email validation, search.
6. **Purchase Orders (`/purchase-orders`)** — Multi-line PO builder, Approve / Cancel / Receive / Edit / Delete. **Receiving automatically increases product stock and blocks duplicate receives.**
7. **Stock Inward (`/stock-inward`)** — Record incoming stock, search & date filter, automatic stock increase with live preview.
8. **Stock Outward (`/stock-outward`)** — Record issued stock, search & date filter, **strict negative-stock prevention**.
9. **Low Stock Alerts (`/low-stock`)** — Out-of-stock & low-stock alerts with one-click **Create PO** shortcut.
10. **Purchase Reports (`/reports`)** — KPI summary, date range filter, Product-wise & Supplier-wise tabs, bar chart, and **CSV Export**.
