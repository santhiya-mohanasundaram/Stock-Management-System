# StockPilot — Java Spring Boot Backend

REST API backend for **StockPilot – Smart Stock Management**, built with **Java 21**, **Spring Boot 3.3.5**, **Spring Data JPA (Hibernate)**, **Spring Security (JWT + BCrypt)**, **Spring Validation**, **Maven**, and **MySQL 8+**.

> **Important Note on Database Schema:** No separate `Database/` folder was present inside this workspace when the backend was generated. No `Database/` files were created or modified. Hibernate is configured with `spring.jpa.hibernate.ddl-auto=validate` so it strictly validates against your existing `stockpilot_db` schema without dropping or recreating tables. See [Expected MySQL Schema](#expected-mysql-schema) below to verify or align your `stockpilot_db` tables.

---

## Requirements

- **Java 21** (Eclipse Temurin / OpenJDK 21)
- **Maven 3.9+**
- **MySQL 8.0+** (running locally on `localhost:3306` with database `stockpilot_db`)

---

## Maven Installation

### Option 1: Using Windows Package Manager (`winget`)
```powershell
winget install Apache.Maven
```
Reopen your terminal and verify:
```powershell
java -version
mvn -version
```

### Option 2: Manual Install
1. Download Apache Maven 3.9+ binary zip from https://maven.apache.org/download.cgi.
2. Extract to `C:\Tools\apache-maven-3.9.x`.
3. Add `C:\Tools\apache-maven-3.9.x\bin` to your system `PATH`.
4. Ensure `JAVA_HOME` points to your **JDK 21** directory (for example, `C:\Program Files\Eclipse Adoptium\jdk-21.0.13.9-hotspot`).

---

## Environment Setup

No real credentials or JWT secrets are hardcoded in `application.properties`. Set the following environment variables before running the application:

| Variable | Required | Default | Description |
|---|---|---|---|
| `DB_USERNAME` | Yes | — | MySQL username |
| `DB_PASSWORD` | Yes | — | MySQL password |
| `JWT_SECRET` | Yes | — | Base64 or raw secret string (at least 32 bytes / 256 bits) |
| `DB_HOST` | No | `localhost` | MySQL host |
| `DB_PORT` | No | `3306` | MySQL port |
| `DB_NAME` | No | `stockpilot_db` | MySQL database name |
| `JWT_EXPIRATION_MS` | No | `86400000` | JWT lifetime in ms (24 hours) |
| `CORS_ALLOWED_ORIGINS` | No | `http://localhost:5173,http://127.0.0.1:5173` | Allowed React frontend origins (comma-separated) |
| `SERVER_PORT` | No | `8080` | Server HTTP port |

### PowerShell (Windows)
```powershell
$env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-21.0.13.9-hotspot"
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "your_mysql_password"
$env:JWT_SECRET = "replace-with-a-secure-random-secret-key-at-least-32-chars"
```

### Bash / macOS / Linux
```bash
export DB_USERNAME="root"
export DB_PASSWORD="your_mysql_password"
export JWT_SECRET="replace-with-a-secure-random-secret-key-at-least-32-chars"
```

---

## Expected MySQL Schema

The JPA entities map to the following tables in `stockpilot_db` (validated with `spring.jpa.hibernate.ddl-auto=validate`):

```sql
CREATE DATABASE IF NOT EXISTS stockpilot_db;
USE stockpilot_db;

CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'ADMIN',
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME NOT NULL
);

CREATE TABLE categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL UNIQUE,
    description VARCHAR(500),
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL
);

CREATE TABLE suppliers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    contact_person VARCHAR(120),
    phone VARCHAR(40),
    email VARCHAR(150) UNIQUE,
    address VARCHAR(500),
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL
);

CREATE TABLE products (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(180) NOT NULL,
    sku VARCHAR(60) NOT NULL UNIQUE,
    category_id BIGINT NOT NULL,
    description VARCHAR(1000),
    quantity INT NOT NULL DEFAULT 0,
    unit_price DECIMAL(12, 2) NOT NULL,
    min_stock_level INT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE TABLE purchase_orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    po_number VARCHAR(50) NOT NULL UNIQUE,
    supplier_id BIGINT NOT NULL,
    order_date DATE NOT NULL,
    expected_delivery_date DATE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    received_at DATE,
    total_amount DECIMAL(14, 2) NOT NULL DEFAULT 0.00,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    CONSTRAINT fk_po_supplier FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
);

CREATE TABLE purchase_order_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    purchase_order_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(12, 2) NOT NULL,
    line_total DECIMAL(14, 2) NOT NULL,
    CONSTRAINT fk_poi_order FOREIGN KEY (purchase_order_id) REFERENCES purchase_orders(id) ON DELETE CASCADE,
    CONSTRAINT fk_poi_product FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE stock_inward (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    product_id BIGINT NOT NULL,
    supplier_id BIGINT,
    quantity INT NOT NULL,
    entry_date DATE NOT NULL,
    reference_no VARCHAR(80),
    notes VARCHAR(500),
    created_at DATETIME NOT NULL,
    CONSTRAINT fk_inward_product FOREIGN KEY (product_id) REFERENCES products(id),
    CONSTRAINT fk_inward_supplier FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
);

CREATE TABLE stock_outward (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    product_id BIGINT NOT NULL,
    quantity INT NOT NULL,
    reason VARCHAR(255) NOT NULL,
    entry_date DATE NOT NULL,
    reference_no VARCHAR(80),
    created_at DATETIME NOT NULL,
    CONSTRAINT fk_outward_product FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE stock_transactions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    product_id BIGINT NOT NULL,
    transaction_type VARCHAR(20) NOT NULL,
    quantity_change INT NOT NULL,
    balance_before INT NOT NULL,
    balance_after INT NOT NULL,
    reference_no VARCHAR(80),
    notes VARCHAR(500),
    created_at DATETIME NOT NULL,
    CONSTRAINT fk_tx_product FOREIGN KEY (product_id) REFERENCES products(id)
);
```

Store admin passwords as **BCrypt** hashes in `users.password_hash`.

---

## Run Commands

From the `Backend/` folder:

```powershell
# Compile & package
mvn clean package

# Run the backend server
mvn spring-boot:run
```

The API will be available at: `http://localhost:8080/api`

---

## REST API Endpoints

All endpoints except `POST /api/auth/login` require an `Authorization: Bearer <token>` header.

### Authentication
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/login` | Authenticate admin and return JWT |
| `GET` | `/api/auth/me` | Return current authenticated user |

### Dashboard
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/dashboard/summary` | Totals, inventory value, low stock count, PO status counts |
| `GET` | `/api/dashboard/stock-overview` | Stock grouped by category and recent movements |
| `GET` | `/api/dashboard/purchase-analytics` | Monthly spend trends and PO status breakdown |

### Products
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/products` | List all products |
| `GET` | `/api/products/{id}` | Get product by ID |
| `POST` | `/api/products` | Create product (rejects duplicate SKU with `409`) |
| `PUT` | `/api/products/{id}` | Update product (rejects duplicate SKU with `409`) |
| `DELETE` | `/api/products/{id}` | Delete product (blocked with `409` if referenced) |

### Categories
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/categories` | List categories with linked product counts |
| `POST` | `/api/categories` | Create category |
| `PUT` | `/api/categories/{id}` | Update category |
| `DELETE` | `/api/categories/{id}` | Delete category (blocked with `409` if products exist) |

### Suppliers
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/suppliers` | List suppliers |
| `POST` | `/api/suppliers` | Create supplier |
| `PUT` | `/api/suppliers/{id}` | Update supplier |
| `DELETE` | `/api/suppliers/{id}` | Delete supplier (blocked with `409` if referenced) |

### Purchase Orders
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/purchase-orders` | List purchase orders with items |
| `GET` | `/api/purchase-orders/{id}` | Get purchase order by ID |
| `POST` | `/api/purchase-orders` | Create PO (`PENDING`, does **not** increase stock) |
| `PUT` | `/api/purchase-orders/{id}` | Update `PENDING`/`APPROVED` PO |
| `PATCH` | `/api/purchase-orders/{id}/status` | Update PO status (use `/receive` to mark `RECEIVED`) |
| `POST` | `/api/purchase-orders/{id}/receive` | Receive PO exactly once, increase stock, log inward & transaction |

### Stock
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/stock-inward` | List stock inward records |
| `POST` | `/api/stock-inward` | Record stock inward and increase product stock |
| `GET` | `/api/stock-outward` | List stock outward records |
| `POST` | `/api/stock-outward` | Record stock outward (blocks negative stock with `400`) |
| `GET` | `/api/stock/low-stock` | List products where `quantity <= minStockLevel` |

### Reports
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/reports/purchases?startDate=&endDate=` | Summary KPIs and matching POs |
| `GET` | `/api/reports/purchases/products?startDate=&endDate=` | Product-wise spend aggregation |
| `GET` | `/api/reports/purchases/suppliers?startDate=&endDate=` | Supplier-wise spend aggregation |
| `GET` | `/api/reports/purchases/export?type=products&startDate=&endDate=` | Download CSV (`type`: `orders`, `products`, or `suppliers`) |

---

## Testing

The integration test suite runs against an in-memory **H2** database configured in MySQL compatibility mode (`src/test/resources/application-test.properties`), so tests run safely without modifying production MySQL data.

```powershell
mvn test
```

Tests verify:
- Admin login, invalid credentials, unauthorized access (`401`), and `/api/auth/me`
- Category, Supplier, and Product CRUD with duplicate SKU rejection (`409`)
- Referential delete protection for Categories, Suppliers, and Products (`409`)
- Purchase order creation does **not** increase stock
- Direct `PATCH` to `RECEIVED` is blocked (`400`)
- Purchase order receiving increases stock **exactly once** (duplicate receive returns `409`)
- Stock inward increases stock and stock outward decreases stock
- Negative stock prevention (`400`)
- Stock transaction audit history entries (`PO_RECEIVE`, `INWARD`, `OUTWARD`)
- Low stock alerts, dashboard analytics, purchase reports, and CSV export (`text/csv`)
