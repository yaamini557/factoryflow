# FactoryFlow ERP — Kaveri Heritage Snacks

A full-featured, transactional manufacturing ERP and customer ordering portal built for **Kaveri Heritage Snacks** using React, TypeScript, Tailwind CSS, `decimal.js`, and Firebase Firestore + Authentication (with a cleanly separated `IErpRepository` abstraction and reference Supabase PostgreSQL schema in `src/repositories/supabaseSchema.sql`).

## Architecture & Modules

1. **Public Customer Ordering Storefront**: Browse featured products, filter by category/search, calculate live intra/inter-state GST in the cart drawer, register/sign in with Google Auth (`customer_accounts` linked to `customers`), place orders, receive status notifications, and download GST invoice PDFs.
2. **Executive Dashboard**: Today's orders, GST sales billed, outstanding receivables, cost per good packet, FG/RM stock levels, shortage & yield variance alerts, interactive charts, and the 7-point `Murukku 200g` benchmark verification table.
3. **Master Data Management**: Full CRUD for Finished Snack Products, Raw Materials, Customers, and Suppliers.
4. **Bill of Materials (BOM)**: Batch ingredient recipes with standard cost per packet calculation.
5. **Purchases & Traceable Stock Ledger**: Weighted-average RM cost updates inside atomic transactions and append-only movement ledger with CSV export.
6. **Production Floor & Requirements**: Shortage-driven Production Requirements queue (Approve & Load Batch), BOM planned vs actual issue tracking, yield variance, damaged pouches, overheads, and automatic unblocking of eligible shortage orders upon production completion.
7. **Sales Orders**: Mobile-friendly manual order entry (phone/WhatsApp/direct) with searchable Customer and Product selectors, own-order/portal filters, and Customer-Wise Sales summary.
8. **Dispatch Operations**: Order verification queue, Production Requirement approvals, atomic FG stock deduction, and automatic GST Tax Invoice generation.
9. **GST Invoices & Payments**: CGST/SGST vs IGST invoice register, multi-line preview modal, downloadable GST Tax Invoice PDFs (`jspdf`), and payment receipt entry.
10. **Costing & Audit Reports**: Strict read-only statutory GST sales, production costing, closing inventory valuation, purchases, collections, and customer outstanding reports with CSV exports.
11. **Employees & Roles**: Staff directory management linked cleanly with notification routing (`routing_directory`).
12. **Company Settings**: Editable company branding, tagline, contact details, GSTIN/origin state, and role access governance.

## User Roles (RBAC)

- **Owner**: Complete executive dashboard, company branding/GST governance, and high-impact alerts (no routine order bell noise).
- **Factory Admin**: Verify/approve/reject orders (Portal + Salesman), approve production requirements, dispatch goods, issue GST invoices, and record payments.
- **Salesman**: Mobile-friendly manual order entry, own order status tracking, customer management, and customer-wise sales.
- **Production Supervisor**: Raw material receipts/issues, BOMs, daily production runs, wastage/damage logging, and requirement execution.
- **Accountant / Auditor**: Strict read-only access to all reports, ledgers, invoices, PDFs, and CSV exports.

## Public Internship Demo Mode

Switch between **Customer Storefront**, **Public Internship Demo ERP**, and **Staff ERP**:
- **Public Internship Demo Mode** runs in an isolated `workspaceId: 'factoryflow_demo'` sandbox (`demoErpRepository`) with full 5-role switching and isolated seed/reset, never exposing production data or personal owner credentials.
- Click **Seed Opening Stock** or **Run 8-Step Benchmark** on the Dashboard to load Kaveri Heritage Snacks (`Murukku 200g`, `Ribbon Pakoda 200g`, `Madras Mixture 200g`) and verify every benchmark calculation live.

## Running Tests & Verification

```bash
npm install
npm test                                    # Runs decimal.js engine & portal calculation tests
npx tsx --test firestore.rules.test.ts      # Validates Firestore security rules & schema compliance
npm run lint                                # TypeScript type checking
npm run build                               # Production Vite build check
```
