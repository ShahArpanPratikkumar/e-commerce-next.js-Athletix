<div align="center">

# ⚡ ATHLETIX — Pro Sports E-Commerce Platform

**A production-grade, full-stack sports equipment & gear storefront with an analytics-driven Admin Command Center.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-athletix--sport.vercel.app-10B981?style=for-the-badge&logo=vercel&logoColor=white)](https://athletix-sport.vercel.app/)
[![Next.js](https://img.shields.io/badge/Next.js-16_App_Router-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas_%2B_Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Zustand](https://img.shields.io/badge/Zustand-Persisted_State-F59E0B?style=for-the-badge)](https://zustand-demo.pmnd.rs/)

[Explore Live Store](https://athletix-sport.vercel.app/) · [Browse Products](https://athletix-sport.vercel.app/products) · [Admin Panel](https://athletix-sport.vercel.app/admin)

</div>

---

## Overview

**Athletix** is a full-stack e-commerce web application built for **pro-grade sports equipment & athletic gear** across **8 sports categories**—Cricket, Football, Badminton, Tennis, Basketball, Gym & Fitness, Running, and Cycling.

It combines a fast, SEO-friendly **Storefront** (Server Components, ISR/SSG, Zustand guest-to-DB cart sync, Cash on Delivery checkout, and verified-buyer reviews) with a dedicated **Admin Command Center** (MongoDB aggregation analytics, 7-day revenue bar chart, ledger-backed revenue accounting, controlled order state machine, and full product CRUD).

---

## Live Demo & Test Credentials

| Resource | Details |
| :--- | :--- |
| **Live Storefront** | [https://athletix-sport.vercel.app/](https://athletix-sport.vercel.app/) |
| **Admin Dashboard** | [https://athletix-sport.vercel.app/admin](https://athletix-sport.vercel.app/admin) |
| **Admin Test Login** | `admin@novacart.com` / `Admin@123456` |
| **Customer Test Login** | `customer@novacart.com` / `Customer@123456` |

---

## System Architecture

```mermaid
flowchart LR
    UI["Storefront & Admin UI<br/>(RSC + Client Components)"] -->|"Mutations"| SA["Server Actions<br/>(Zod + Auth Checks)"]
    UI -->|"REST Calls"| RH["Route Handlers<br/>(/api/*)"]
    UI <-->|"Guest Cart & Wishlist<br/>(localStorage)"| Z["Zustand Stores"]
    Z -->|"Login Merge / Sync"| SA
    SA --> SVC["Shared Service Layer<br/>(product, order, cart, review, stats)"]
    RH --> SVC
    SVC --> DB[("MongoDB Atlas<br/>Mongoose Models")]
    AUTH["Auth.js (JWT + Role)<br/>Credentials & Google"] --> SA
    AUTH --> RH
```

---

## Key Features

### Storefront (Customer Experience)
- **Sports Catalog & Discovery**: Home showcase with 8 Top-Rated & 8 Latest Arrivals, `/products` with server-side pagination (12/page), full-text search, sorting (`newest`, `price_asc`, `price_desc`, `rating`), and multi-faceted sidebar filters (sport category, subcategory, brand, price range).
- **Nested Sport Routes**: `/categories` and dynamic `/categories/[...slug]` (e.g., `/categories/cricket/bats`, `/categories/football/cleats`).
- **Product Detail Experience (`/products/[id]`)**: SSG + ISR (`generateStaticParams`), image gallery, variant & quantity selectors, live stock status, wishlist toggle, Suspense-streamed related gear, and verified-buyer reviews.
- **Persistent Cart & Automatic DB Sync**: Guest carts persist in `localStorage` via Zustand. On login, guest items automatically merge into MongoDB (capping at live stock and dropping inactive items). On logout, local state clears while the DB cart remains preserved.
- **Wishlist (`/wishlist`)**: Persisted product IDs with instant toggle across cards and detail pages.
- **Cash on Delivery Checkout (`/checkout`)**: Protected route using React Hook Form + Zod; server-side price & stock verification, atomic stock decrement, and order confirmation (`/orders/[id]/success`).
- **Order Tracking & Self-Service (`/orders`, `/orders/[id]`)**: Filterable order history, full `statusHistory` timeline, **Cancel Order** (`PENDING` / `CONFIRMED`), and **7-Day Return Request** (`DELIVERED`).
- **Verified Buyer Reviews**: Restricted strictly to users with a `DELIVERED` order for that product; supports create, edit, and delete with automatic product `rating` and `numReviews` recalculation.

### Admin Command Center (`/admin`)
- **Analytics & Revenue Ledger Dashboard**:
  - **6 Revenue Cards**: Today, Yesterday, This Week, Last Week, This Month, and All-Time Net Revenue.
  - **Last 7 Days Revenue Chart**: Visual daily bar chart powered by MongoDB `$dateToString` aggregation.
  - **Top-Selling Gear Widget**: Top 5 best-selling products by units sold and revenue.
  - **Operational Widgets**: Order status counts, Recent Orders table, and Low-Stock Alerts (`stock <= 5`).
- **Controlled Order Management (`/admin/orders`)**: Defaults to `PENDING` orders, status filter tabs, search by order number or customer email, pagination, and transition controls with mandatory reason prompts for rejections/cancellations.
- **Product CRUD (`/admin/products`)**: Search & category filters, Add Product (`/admin/products/new`), Edit Product (`/admin/products/[id]/edit`), and smart Delete (soft-archives products referenced in past orders).
- **Users & Reviews Moderation (`/admin/users`, `/admin/reviews`)**: Customer directory with order counts and one-click review moderation.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 16 (App Router), React 19, TypeScript |
| **Styling & Icons** | Tailwind CSS v4, `lucide-react`, `clsx`, `tailwind-merge` |
| **Database & ODM** | MongoDB Atlas + Mongoose (cached connection & indexed schemas) |
| **Authentication** | Auth.js (`next-auth@beta`) — Credentials (`bcryptjs`) + Google OAuth |
| **Client State** | Zustand (`persist` middleware) |
| **Forms & Validation** | React Hook Form, `@hookform/resolvers`, Zod, `useActionState`, `useFormStatus` |
| **Deployment** | Vercel |

---

## Rendering & Caching Strategy

| Route | Strategy | Purpose |
| :--- | :--- | :--- |
| `/`, `/products`, `/categories/**` | **ISR (60s)** | Fast cached catalog with on-demand `revalidatePath()` after admin/review mutations |
| `/products/[id]` | **SSG + ISR** | Pre-built via `generateStaticParams` with Suspense boundaries for reviews & related items |
| `/about`, `/contact`, `/terms` | **Static** | Instant static marketing & policy pages |
| `/cart` | **CSR** | Reads hydrated Zustand `localStorage` cart safely without hydration mismatch |
| `/checkout`, `/orders/**`, `/wishlist`, `/account` | **Dynamic** | Session-protected, user-specific real-time data |
| `/admin/**` | **Dynamic** | Role-protected (`ADMIN`) always-fresh operational views |

---

## Order Status State Machine & Revenue Rules

### Allowed Transitions (`src/lib/order-status.ts`)

```mermaid
stateDiagram-v2
    [*] --> PENDING: Order Placed (COD)
    PENDING --> CONFIRMED: Admin
    PENDING --> REJECTED: Admin (Reason)
    PENDING --> CANCELLED: User / Admin (Reason)
    CONFIRMED --> SHIPPED: Admin
    CONFIRMED --> REJECTED: Admin (Reason)
    CONFIRMED --> CANCELLED: User / Admin (Reason)
    SHIPPED --> DELIVERED: Admin
    DELIVERED --> RETURN_REQUESTED: User within 7 days (Reason)
    RETURN_REQUESTED --> RETURNED: Admin
    RETURN_REQUESTED --> RETURN_REJECTED: Admin (Reason)
```

| From | To | Authorized Role | Reason Required | Side Effects |
| :--- | :--- | :--- | :--- | :--- |
| `PENDING` | `CONFIRMED` | `ADMIN` | No | Appends `statusHistory` |
| `PENDING` | `REJECTED` | `ADMIN` | Yes | Restores stock |
| `PENDING` | `CANCELLED` | `USER` or `ADMIN` | Yes | Restores stock |
| `CONFIRMED` | `SHIPPED` | `ADMIN` | No | Appends `statusHistory` |
| `CONFIRMED` | `REJECTED` | `ADMIN` | Yes | Restores stock |
| `CONFIRMED` | `CANCELLED` | `USER` or `ADMIN` | Yes | Restores stock |
| `SHIPPED` | `DELIVERED` | `ADMIN` | No | Sets `deliveredAt`, creates `SALE` `RevenueEntry` (`+total`) |
| `DELIVERED` | `RETURN_REQUESTED` | `USER` (≤ 7 days) | Yes | Appends `statusHistory` |
| `RETURN_REQUESTED` | `RETURNED` | `ADMIN` | No | Restores stock, creates `REFUND` `RevenueEntry` (`-total`) |
| `RETURN_REQUESTED` | `RETURN_REJECTED` | `ADMIN` | Yes | Appends `statusHistory` |

> **Race-Condition Safety**: Transitions execute an atomic conditional update (`findOneAndUpdate({ _id, status: currentStatus }, ...)`) on the server, returning `409 Conflict` on invalid or concurrent transitions.

### Revenue Ledger (`RevenueEntry`)
Revenue is tracked as an immutable financial ledger rather than inferred from mutable order statuses:
- **`DELIVERED`** → inserts `{ type: "SALE", amount: +order.total }`
- **`RETURNED`** → inserts `{ type: "REFUND", amount: -order.total }`
- Dashboard ranges (**Today**, **Yesterday**, **This Week**, **Last Week**, **This Month**, **7-Day Chart**) are computed via MongoDB aggregation in `src/lib/date-ranges.ts`.

---

## API Endpoints Reference

| Endpoint | Methods | Access | Description |
| :--- | :--- | :--- | :--- |
| `/api/products` | `GET`, `POST` | `GET` Public, `POST` Admin | Paginated/filtered catalog & product creation |
| `/api/products/[id]` | `GET`, `PUT`, `PATCH`, `DELETE` | `GET` Public, Others Admin | Single product read, update, or delete/archive |
| `/api/products/[id]/reviews` | `GET` | Public | Verified reviews for a product |
| `/api/cart` | `GET`, `PUT` | Logged-in User | Load, replace, or merge user cart |
| `/api/orders` | `GET` | User (own) / Admin (all) | List orders with filtering & pagination |
| `/api/orders/[id]` | `GET` | Owner or Admin | Single order details |
| `/api/admin/stats` | `GET` | Admin | Aggregated revenue, order counts, and top gear |
| `/api/auth/[...nextauth]` | `GET`, `POST` | Public | Auth.js authentication endpoints |

---

## State Management Architecture

- **Why Zustand for Cart & Wishlist**: Cart and wishlist state must synchronize across disconnected UI surfaces (navbar badge, product cards, product details, cart page, checkout) and survive page refreshes for guest users via Zustand's `persist` middleware (`localStorage`).
- **Why Local UI State Stays Local**: Ephemeral UI state (selected variant before adding to cart, dropdown open/close, confirmation prompts, form inputs) stays in component-local `useState` or React Hook Form so global stores stay minimal and fast.
- **Why No Zustand Provider Is Needed**: Zustand stores are module-level external stores, allowing any Client Component to subscribe directly without Context Provider boilerplate. (`AuthCartSyncProvider` wraps Auth.js `SessionProvider` solely to run the login/logout cart sync watcher.)
- **Why Backend Product Data Is Not the Source of Truth in Zustand**: MongoDB owns product catalog data, live pricing, and stock. When a user logs in, `AuthCartSyncProvider` pushes guest items to `syncCartAfterLoginAction`, merges them with the saved DB cart, and re-hydrates prices/stock from MongoDB. At checkout, totals are always recomputed on the server.

---

## Project Structure

```text
├── public/images/logo.svg          # Athletix brand emblem
├── product.json                    # 24 pro sports products dataset
├── scripts/seed.ts                 # Idempotent DB seeder (products + test users)
└── src/
    ├── auth.ts                     # Auth.js configuration (Credentials + Google)
    ├── actions/                    # Server Actions (auth, product, cart, order, review)
    ├── app/
    │   ├── (store)/                # Public storefront (Home, Products, Categories, Cart, Static)
    │   ├── (auth)/                 # Guest-only Login & Register
    │   ├── (account)/              # Protected Checkout, Orders, Wishlist, Profile
    │   ├── admin/                  # Admin Dashboard, Orders, Products CRUD, Users, Reviews
    │   └── api/                    # REST Route Handlers
    ├── components/                 # UI, Storefront, Orders, Admin, and Provider components
    ├── hooks/                      # Hydration-safe store hooks
    ├── lib/
    │   ├── mongodb.ts              # Cached Mongoose connection
    │   ├── auth-helpers.ts         # Session & role guards
    │   ├── order-status.ts         # Shared order transition state machine
    │   ├── date-ranges.ts          # Revenue date-range utilities
    │   ├── services/               # Shared business logic layer
    │   ├── stores/                 # Zustand cart & wishlist stores
    │   └── validations/            # Shared Zod schemas
    ├── models/                     # Mongoose schemas (User, Product, Cart, Order, Review, RevenueEntry)
    └── types/                      # Shared TypeScript interfaces & Auth.js augmentation
```

---

## Local Setup & Deployment

1. **Clone & install dependencies**:
   ```bash
   git clone https://github.com/ShahArpanPratikkumar/e-commerce-next.js-Athletix.git
   cd e-commerce-next.js-Athletix
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env.local` and set:
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/ecommerce-store?retryWrites=true&w=majority
   AUTH_SECRET=your-32-char-random-secret
   NEXTAUTH_URL=http://localhost:3000
   AUTH_GOOGLE_ID=          # Optional
   AUTH_GOOGLE_SECRET=      # Optional
   ```

3. **Seed MongoDB with 24 sports products & test accounts**:
   ```bash
   npm run seed
   ```

4. **Start development server**:
   ```bash
   npm run dev
   ```

5. **Deploy on Vercel**:
   - Import the GitHub repository on Vercel.
   - Add `MONGODB_URI`, `AUTH_SECRET`, `AUTH_TRUST_HOST=true`, and `NEXTAUTH_URL` in **Project Settings → Environment Variables**.
   - Ensure `0.0.0.0/0` is whitelisted in **MongoDB Atlas → Network Access**.
