# Athletix — Pro Sports E-Commerce Web App

A complete full-stack sports e-commerce storefront and admin panel built with the **Next.js App Router**, **TypeScript**, **Tailwind CSS**, **MongoDB & Mongoose**, **Auth.js (NextAuth)**, **Zustand**, **React Hook Form**, and **Zod**.

---

## Features

### Storefront (User Side)
- **Catalog & Discovery**: Home page with featured products, categories, and new arrivals; `/products` with server-side pagination, search, sort, category/subcategory, brand, and price range filters; `/categories/[...slug]` nested category/subcategory pages.
- **Product Details**: Image gallery, variant & quantity selectors, stock availability, Add to Cart, Wishlist toggle, related products, and verified-buyer reviews.
- **Persistent Cart & Sync**: Guest cart persisted in `localStorage` via Zustand; automatically synced and merged with MongoDB upon login, and cleared locally on logout.
- **Wishlist**: Saved product IDs in Zustand + `localStorage` with dedicated `/wishlist` page.
- **Checkout (Cash on Delivery)**: Protected `/checkout` route using React Hook Form + Zod; server-side price & stock verification, atomic stock decrement, and order creation.
- **Order Tracking & Self-Service**: `/orders` list with status filters, `/orders/[id]` with full `statusHistory` timeline, Cancel Order (`PENDING`/`CONFIRMED`), and Request Return (`DELIVERED` within 7 days).
- **Verified Reviews**: Only users with a `DELIVERED` order containing the product can submit, edit, or delete their review; product `rating` and `numReviews` recalculate automatically.

### Admin Panel (Admin Side)
- **Dashboard (`/admin`)**: MongoDB-aggregated order counts and Revenue Ledger cards (**Today**, **Yesterday**, **This Week**, **Last Week**), recent orders, and low-stock alerts (`stock <= 5`).
- **Order Management (`/admin/orders`)**: Opens on `PENDING` by default, status tabs, search by order number or customer email, pagination, and controlled status transitions with required reasons for rejections/cancellations.
- **Product CRUD (`/admin/products`)**: Search, category filter, Add Product (`/admin/products/new`), Edit Product (`/admin/products/[id]/edit`), and Delete/Archive (soft-deletes products referenced in orders).
- **Users & Reviews (`/admin/users`, `/admin/reviews`)**: View customer accounts with order counts and moderate reviews.

---

## Tech Stack

- **Framework**: Next.js (App Router), TypeScript, Tailwind CSS
- **Database**: MongoDB with Mongoose
- **Authentication**: Auth.js (`next-auth@beta`) — Credentials + Google OAuth
- **Client State**: Zustand (`persist` middleware)
- **Forms & Validation**: React Hook Form, Zod, Server Actions (`useActionState` / `useFormStatus`)
- **Backend**: Server Actions & App Router Route Handlers (`/api/*`)

---

## Setup Instructions

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env.local` and fill in your values:
   ```bash
   cp .env.example .env.local
   ```
   Required variables:
   - `MONGODB_URI` — MongoDB connection string (local or MongoDB Atlas)
   - `AUTH_SECRET` — Random secret (`openssl rand -base64 32`)
   - `AUTH_GOOGLE_ID` & `AUTH_GOOGLE_SECRET` — Optional Google OAuth credentials
   - `NEXTAUTH_URL` — `http://localhost:3000` in development

3. **Seed the database**:
   ```bash
   npm run seed
   ```
   This imports products from `product.json` and creates the test accounts below.

4. **Run the development server**:
   ```bash
   npm run dev
   ```

---

## Test Accounts (Created by Seed Script)

- **Admin**: `admin@novacart.com` / `Admin@123456`
- **Customer**: `customer@novacart.com` / `Customer@123456`

---

## Order Status Transition Table & Revenue Rules

### Allowed Transitions (`src/lib/order-status.ts`)

| From | To | Who | Reason Required |
| :--- | :--- | :--- | :--- |
| `PENDING` | `CONFIRMED` | Admin | No |
| `PENDING` | `REJECTED` | Admin | Yes |
| `PENDING` | `CANCELLED` | User or Admin | Yes |
| `CONFIRMED` | `SHIPPED` | Admin | No |
| `CONFIRMED` | `REJECTED` | Admin | Yes |
| `CONFIRMED` | `CANCELLED` | User or Admin | Yes |
| `SHIPPED` | `DELIVERED` | Admin | No |
| `DELIVERED` | `RETURN_REQUESTED` | User (within 7 days) | Yes |
| `RETURN_REQUESTED` | `RETURNED` | Admin | No |
| `RETURN_REQUESTED` | `RETURN_REJECTED` | Admin | Yes |

Terminal statuses: `CANCELLED`, `REJECTED`, `RETURNED`, `RETURN_REJECTED`.
Stock is decremented when an order is placed and restored when it transitions to `CANCELLED`, `REJECTED`, or `RETURNED`.

### Revenue Ledger Rules (`RevenueEntry`)
- On `DELIVERED` → creates a `SALE` entry with `+order.total`.
- On `RETURNED` → creates a `REFUND` entry with `-order.total`.
- Dashboard metrics (`Today`, `Yesterday`, `This Week`, `Last Week`) aggregate `RevenueEntry.amount` by `createdAt` using consistent local date ranges in `src/lib/date-ranges.ts`.

---

## State Management Architecture

- **Why Zustand for Cart & Wishlist**: Cart and wishlist state must be shared across unrelated components (navbar badge, product cards, product detail controls, cart page, checkout) and persist across browser refreshes for guest users via Zustand's `persist` middleware (`localStorage`).
- **Why Local UI State Stays Local**: Ephemeral UI state (selected variant before clicking Add to Cart, dropdown open/close, modal confirmation, form inputs) stays in component-local `useState` or React Hook Form so global stores remain minimal and predictable.
- **Why No Zustand Provider Is Needed**: Zustand stores are module-level hooks backed by an external store subscription, so any Client Component can subscribe directly without wrapping the tree in a Redux/Context Provider. (Our `AuthCartSyncProvider` only wraps Auth.js `SessionProvider` and runs the login/logout cart sync watcher.)
- **Why Backend Product Data Is Not Stored as Source of Truth in Zustand**: Product catalog data, prices, stock, and order totals are owned by MongoDB and rendered on the server. When a user logs in, `AuthCartSyncProvider` merges the guest `localStorage` cart into MongoDB (`syncCartAfterLoginAction`), and the server re-hydrates prices/stock from the database. At checkout, totals are always recomputed on the server from live MongoDB product prices.
