# ShopSphere — AWS Serverless E-Commerce Application

**ShopSphere** is a full-stack, event-driven, serverless e-commerce storefront built on **AWS** with a **React + Vite + Tailwind CSS** frontend and a **Node.js 22** serverless backend.

---

## Table of Contents
1. [Executive Summary & Objectives](#1-executive-summary--objectives)
2. [System Architecture](#2-system-architecture)
3. [AWS Services Used](#3-aws-services-used)
4. [Backend Services & API Route Inventory](#4-backend-services--api-route-inventory)
5. [Data Model & Storage](#5-data-model--storage)
6. [Authentication & Authorization](#6-authentication--authorization)
7. [Async & Event-Driven Order Workflow](#7-async--event-driven-order-workflow)
8. [Frontend Features & Pages](#8-frontend-features--pages)
9. [Security, Monitoring & Cost Considerations](#9-security-monitoring--cost-considerations)
10. [Local Development & Build](#10-local-development--build)
11. [Known Limitations & Future Enhancements](#11-known-limitations--future-enhancements)

---

## 1. Executive Summary & Objectives

ShopSphere separates the user-facing storefront, synchronous REST/HTTP APIs, and asynchronous order/inventory processing into independent, scalable AWS managed services:

- **Global HTTPS storefront:** React + Vite SPA hosted privately on **Amazon S3** and delivered via **Amazon CloudFront (OAC)**.
- **Managed identity:** Customer registration (with email OTP), login, password reset, change password, global sign-out, and account deletion powered by **Amazon Cognito**.
- **Router-based Lambda compute:** 3 service-level HTTP Router Lambdas (`catalogRouter`, `cartRouter`, `orderRouter`) + 3 async event Lambdas (`syncInventorySQS`, `processOrderEvent`, `syncCognitoUser`) on **Node.js 22**.
- **Polyglot persistence:** **Amazon DynamoDB** for fast product catalog and 15-minute TTL cart holds; **Amazon RDS MySQL 8.0** for relational users, orders, order items, and user settings.
- **Event-driven workflows:** **Amazon SQS (+ DLQ)** for atomic inventory reservation/release and **Amazon EventBridge** for asynchronous order confirmation.
- **Observability:** Structured JSON logging (`shared/utils/logger.js`) outputting `requestId`, `userId`, `method`, `path`, and `service` to **Amazon CloudWatch Logs**.

---

## 2. System Architecture

### 2.1 High-Level Architecture Diagram

![ShopSphere AWS Serverless Architecture](./docs/shopsphere-architecture.jpg)

> **Note:** Amazon OpenSearch (optional search acceleration) and AWS WAF (optional edge firewall) are designed for and supported in the architecture; `searchProducts.js` includes a built-in **case-insensitive DynamoDB fallback** when OpenSearch is disabled.

### 2.2 Synchronous API Request Flow

```mermaid
sequenceDiagram
    participant B as Browser (React SPA)
    participant C as Amazon Cognito
    participant A as API Gateway (HTTP API v2)
    participant L as Service Router Lambda
    participant D as DynamoDB / RDS MySQL

    B->>C: Sign Up / Verify OTP / Sign In
    C-->>B: JWT ID Token + Access Token
    B->>A: GET /products (Public)
    A->>L: Invoke catalogRouter
    L->>D: Scan shopsphere-products
    D-->>L: Product List
    L-->>B: 200 OK { success: true, data }
    B->>A: GET /cart (Authorization: Bearer JWT)
    A->>A: Validate JWT via Cognito Authorizer
    A->>L: Invoke cartRouter
    L->>D: Query shopsphere-cart by userId
    D-->>L: Cart Items
    L-->>B: 200 OK { success: true, data }
```

---

## 3. AWS Services Used

| Service | Role in ShopSphere |
| --- | --- |
| **Amazon S3** | Private hosting for built React frontend assets (`dist/`) |
| **Amazon CloudFront** | HTTPS delivery, caching, SPA routing (`403`/`404` → `/index.html`) via OAC |
| **Amazon Cognito** | User pool authentication, email OTP, JWT tokens, Post-Confirmation trigger |
| **Amazon API Gateway** | HTTP API v2 with CORS (`Idempotency-Key` supported) and JWT Authorizer |
| **AWS Lambda** | Serverless compute (`nodejs22.x`) for HTTP routers and async event consumers |
| **Amazon DynamoDB** | `PAY_PER_REQUEST` tables for product catalog and cart (with 15-min TTL) |
| **Amazon RDS MySQL 8.0** | Relational storage for `users`, `orders`, `order_items`, and `user_settings` |
| **Amazon SQS (+ DLQ)** | Buffers inventory `RESERVE`/`RELEASE` messages with dead-letter queue |
| **Amazon EventBridge** | Custom event bus (`shopsphere-order-events`) for `CheckoutCompleted` events |
| **Amazon CloudWatch Logs** | Structured JSON logs for all Lambda routers, handlers, and consumers |
| **AWS IAM** | Execution roles granting least-privilege access to DynamoDB, SQS, and EventBridge |

---

## 4. Backend Services & API Route Inventory

### 4.1 Lambda Functions
| Lambda Name | Type | Responsibility |
| --- | --- | --- |
| `shopsphere-catalogRouter` | HTTP Router | Routes all `/products*` and `/health` requests |
| `shopsphere-cartRouter` | HTTP Router | Routes all `/cart*` and checkout requests |
| `shopsphere-orderRouter` | HTTP Router (VPC) | Routes `/orders`, `/profile`, `/settings`, `/contact`, `/auth/logout` |
| `shopsphere-syncInventorySQS` | SQS Consumer | Atomically reserves/releases product stock on cart changes |
| `shopsphere-processOrderEvent` | EventBridge Consumer (VPC) | Inserts orders & order items transactionally (idempotent) |
| `shopsphere-syncCognitoUser` | Cognito Trigger (VPC) | Syncs confirmed Cognito users into RDS MySQL `users` table |

### 4.2 API Gateway Routes
| Method | Path | Auth | Target Lambda | Description |
| --- | --- | --- | --- | --- |
| `GET` | `/health` | Public | `catalogRouter` | Service health check |
| `GET` | `/products` | Public | `catalogRouter` | List all products |
| `GET` | `/products/search?q=` | Public | `catalogRouter` | Case-insensitive product search |
| `GET` | `/products/{id}` | Public | `catalogRouter` | Fetch single product details |
| `POST` | `/products` | Public | `catalogRouter` | Create a new product |
| `POST` | `/contact` | Public | `orderRouter` | Submit a contact form message |
| `GET` | `/cart` | Cognito JWT | `cartRouter` | Get authenticated user's cart |
| `POST` | `/cart` | Cognito JWT | `cartRouter` | Add item (increments quantity atomically) |
| `PUT` | `/cart` | Cognito JWT | `cartRouter` | Update item quantity (1–10) |
| `PUT` | `/cart/{itemId}` | Cognito JWT | `cartRouter` | Update item quantity by path ID |
| `DELETE` | `/cart/{itemId}` | Cognito JWT | `cartRouter` | Remove item & release stock via SQS |
| `POST` | `/cart/checkout` | Cognito JWT | `cartRouter` | Publish `CheckoutCompleted` event with `Idempotency-Key` |
| `GET` | `/orders` | Cognito JWT | `orderRouter` | Get order history with nested `items` |
| `GET` | `/profile` | Cognito JWT | `orderRouter` | Fetch user profile from RDS MySQL |
| `GET` | `/settings` | Cognito JWT | `orderRouter` | Fetch user notification/region settings |
| `PUT` | `/settings` | Cognito JWT | `orderRouter` | Save user settings to RDS MySQL |
| `POST` | `/auth/logout` | Cognito JWT | `orderRouter` | Audit log user logout event |

---

## 5. Data Model & Storage

### 5.1 Amazon DynamoDB Tables
| Table Name | Partition Key | Sort Key | Features |
| --- | --- | --- | --- |
| `shopsphere-products` | `productId` (String) | — | `PAY_PER_REQUEST`, Streams enabled (for optional OpenSearch) |
| `shopsphere-cart` | `userId` (String) | `productId` (String) | `PAY_PER_REQUEST`, TTL on `expiresAt` (15-min stock hold) |

### 5.2 Amazon RDS MySQL Schema

```mermaid
erDiagram
    USERS ||--o{ ORDERS : places
    ORDERS ||--|{ ORDER_ITEMS : contains
    USERS ||--o| USER_SETTINGS : configures

    USERS {
        varchar user_id PK
        varchar full_name
        varchar email UK
        timestamp created_at
    }
    ORDERS {
        int order_id PK
        varchar user_id FK
        varchar idempotency_key UK
        decimal total_amount
        varchar status
        timestamp created_at
    }
    ORDER_ITEMS {
        int id PK
        int order_id FK
        varchar product_id
        varchar title
        int quantity
        decimal price
    }
    USER_SETTINGS {
        varchar user_id PK,FK
        boolean order_updates
        boolean shipping_alerts
        boolean price_drops
        boolean email_promotions
        varchar currency
        varchar language
        varchar timezone
        timestamp updated_at
    }
```

---

## 6. Authentication & Authorization

- **Sign Up & Email OTP Verification:** Handled directly by Amazon Cognito (`SignUpCommand`, `ConfirmSignUpCommand`, `ResendConfirmationCodeCommand`).
- **Sign In & Token Management:** Uses `USER_PASSWORD_AUTH` returning ID and Access tokens stored in `sessionStorage` with automatic `401` cleanup (`shopsphere:unauthorized` event).
- **Password Management:**
  - **Forgot Password (`/forgot-password`):** Logged-out OTP reset flow (`ForgotPasswordCommand` / `ConfirmForgotPasswordCommand`).
  - **Change Password (`/change-password`):** Authenticated flow (`ChangePasswordCommand`).
- **Sign Out & Delete Account:** Supports Cognito `GlobalSignOutCommand` (revoke tokens across all devices) and `DeleteUserCommand` from **Settings**.
- **API Authorization:** Protected routes validate the Cognito JWT at API Gateway before invoking Lambda.

---

## 7. Async & Event-Driven Order Workflow

```mermaid
sequenceDiagram
    participant U as User
    participant Cart as cartRouter Lambda
    participant DDB as DynamoDB (Cart / Products)
    participant SQS as SQS (inventory-queue)
    participant Inv as syncInventorySQS
    participant EB as EventBridge (order-events)
    participant Proc as processOrderEvent
    participant RDS as RDS MySQL

    U->>Cart: POST /cart (add item)
    Cart->>DDB: Atomic ADD quantity (15-min TTL)
    Cart->>SQS: Send RESERVE message
    SQS->>Inv: Trigger batch (ReportBatchItemFailures)
    Inv->>DDB: Decrement product stock

    U->>Cart: POST /cart/checkout (Idempotency-Key)
    Cart->>EB: Publish CheckoutCompleted
    Cart->>DDB: Batch clear cart items
    Cart-->>U: 202 Accepted { idempotencyKey, totalAmount }
    EB->>Proc: Trigger processOrderEvent
    Proc->>RDS: Begin TX -> INSERT orders (unique idempotency_key) & order_items -> Commit
```

- **Idempotency:** Duplicate `CheckoutCompleted` deliveries are safely skipped via MySQL `UNIQUE` constraint on `idempotency_key` (`ER_DUP_ENTRY`).
- **Fault Isolation:** Failed SQS inventory updates use `ReportBatchItemFailures` and move to `shopsphere-inventory-dlq` after 3 retries.

---

## 8. Frontend Features & Pages

Built with **React**, **Vite**, **Tailwind CSS**, **Lucide Icons**, and **React Hot Toast** using an **Obsidian Charcoal (`stone-900`) + Warm Amber (`amber-600`)** design system:

- **Storefront:** `HomePage` (editorial hero, category tiles, search, trust strip), `ProductDetailsPage` (auto scroll-to-top, stock badge, live currency conversion).
- **Cart & Checkout:** `CartDrawer` (scroll-locked background, hidden scrollbar, 15-min hold countdown, product thumbnails), `CheckoutPage`, `OrderSuccessPage`, `OrdersPage` (KPI summary cards, nested ordered items & product thumbnails).
- **Account & Auth:** `LoginPage`, `RegisterPage` (with Resend OTP), `ForgotPasswordPage` (2-step reset), `ChangePasswordPage`, `ProfilePage`, `SettingsPage` (MySQL-synced toggles, live currency conversion `INR`/`USD`/`EUR`/`GBP`, Active Sessions, Delete Account).
- **Info & Legal:** `AboutPage`, `ContactPage` (wired to `POST /contact`), `PrivacyPolicyPage`, `TermsPage`, `ShippingInfoPage`, `NotFoundPage`.

---

## 9. Security, Monitoring & Cost Considerations

- **Private database tier:** RDS MySQL runs in private subnets with encryption at rest; port `3306` accepts connections only from `shopsphere-lambda-sg`.
- **No tech-stack leakage:** Customer-facing UI avoids exposing internal cloud/database names.
- **Input validation:** Routers and handlers return HTTP `400` on invalid JSON or invalid numeric values (`price <= 0`, negative stock, non-positive quantity), `404` on missing routes, and `405` (with `Allow` header) on disallowed methods.
- **Structured logging:** `shared/utils/logger.js` emits single-line JSON logs for CloudWatch Logs Insights without leaking stack traces in HTTP responses.
- **Optional email helper:** `shared/utils/mailer.js` (Nodemailer + Gmail App Password) is ready for transactional emails without SES sandbox restrictions.

---

## 10. Local Development & Build

### Backend (`shopsphere-backend/`)
```powershell
npm install
npm run dev             # Starts local Express API adapter on port 4000
npm run build:lambdas   # Bundles all Lambda routers & consumers into dist/
node seed/seedProducts.js
```

### Frontend (`shopsphere-frontend/`)
```powershell
npm install
npm run dev             # Starts Vite dev server on http://localhost:5173
npm run build           # Builds production bundle into dist/
```

---

## 11. Known Limitations & Future Enhancements

- **Pagination:** Add `LastEvaluatedKey` pagination to `getProducts.js` and `LIMIT/OFFSET` to `getOrders.js` for large catalogs/order histories.
- **Payment Gateway:** Integrate Stripe or Razorpay for live payment capture before publishing `CheckoutCompleted`.
- **Order Lifecycle:** Add `SHIPPED` / `DELIVERED` / `CANCELLED` states and order cancellation endpoints.
- **Transactional Emails:** Attach `shared/utils/mailer.js` to an EventBridge/SQS non-VPC email worker for welcome emails and order receipts.
- **Optional Edge Hardening:** Enable AWS WAF and Amazon OpenSearch in production environments.
