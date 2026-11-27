# FactoryFlow Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Identity Integrity**: Every document created must record `createdBy == request.auth.uid`, and `createdBy`/`createdAt` are immutable after creation.
2. **Prevent Self-Assigned Roles**: Non-bootstrapped users cannot assign themselves `owner` or `admin` roles on `/users/{userId}` creation or update; only verified `owner`/`admin` users may modify roles.
3. **PII Isolation**: User email addresses are stored in `/users/{userId}/private/info` and restricted strictly to the owning user or bootstrapped owner.
4. **Immutable Ledger**: `/stock_ledger/{entryId}`, `/purchases/{purchaseId}`, `/production_runs/{runId}`, and `/payments/{paymentId}` are append-only (updates and deletes forbidden except owner reset/cleanup).
5. **Terminal Order Locking**: Once a `/sales_orders/{orderId}` reaches `dispatched` or `rejected`, non-admin users cannot alter its status or quantities.
6. **Atomic References**: Purchases must reference an existing raw material and supplier; BOM items must reference an existing product and raw material; invoices must reference an existing sales order and customer.
7. **Server Timestamps**: `createdAt` and `updatedAt` must equal `request.time`.

## 2. Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Read**: `get /products/murukku_200g` with `auth = null`.
2. **Unverified Email Write**: `create /sales_orders/so_1` with `email_verified = false`.
3. **Role Privilege Escalation on Create**: Non-owner user creates `/users/attacker` with `role: "owner"`.
4. **Role Privilege Escalation on Update**: Salesman updates `/users/salesman_uid` changing `role` to `"admin"`.
5. **Shadow Ghost Field Injection**: User creates `/products/p_1` with extra field `isApproved: true`.
6. **CreatedBy Spoofing**: User A creates `/sales_orders/so_2` with `createdBy: "user_b_uid"`.
7. **Client Timestamp Forgery**: User creates `/purchases/pur_1` with backdated `createdAt`.
8. **ID Poisoning**: User writes `/raw_materials/${"a".repeat(200)}` (exceeds 128 chars or invalid regex).
9. **Auditor Mutation Attempt**: Auditor attempts to create `/sales_orders/so_3` or update `/products/murukku_200g`.
10. **Salesman Approving Own Order**: Salesman updates `/sales_orders/so_1` setting `status: "approved"`.
11. **Ledger Tampering**: Non-owner attempts `update` or `delete` on `/stock_ledger/entry_1`.
12. **PII Cross-Read**: User B attempts `get /users/user_a/private/info`.
