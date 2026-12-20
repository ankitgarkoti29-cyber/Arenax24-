# Security Specification & Payload-First TDD

## 1. Data Invariants
1. **Default-Deny Catch-All**: Every path not explicitly matched is denied for both reads and writes.
2. **Admin-Only Catalog Mutations**: Only verified admins (`ankitgarkoti29@gmail.com` with `email_verified == true` or a UID present in `/admins/{uid}`) may create, update, reorder, toggle, or delete `/categories/{categoryId}` or create/delete `/tournaments/{tournamentId}`.
3. **Referential Integrity on Tournaments**: A tournament cannot be created unless its `categoryId` exists in `/categories/{categoryId}`.
4. **Controlled Slot Decrement**: Signed-in verified players may decrement `availableSlots` on an open tournament by exactly `1` while ensuring `availableSlots >= 0` and all other tournament fields remain immutable.
5. **Private User & Registration Isolation**: `/users/{userId}`, `/users/{userId}/transactions/{transactionId}`, and `/registrations/{registrationId}` strictly isolate reads and lists to the owning user (`userId == request.auth.uid`) or verified admin. No PII is stored in public collections.
6. **Strict Schema & Bounds**: Every write enforces `isValidId()`, required/allowed key lists (`hasAll` + `hasOnly`), string `.size()` bounds, numeric range checks, and server timestamps (`request.time`).

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unverified Admin Spoof**: Write to `/categories/hack` with `token.email == "ankitgarkoti29@gmail.com"` and `token.email_verified == false`.
2. **Shadow Field Injection on Category**: Admin create `/categories/test` with extra field `isFeatured: true`.
3. **Oversized Document ID Poisoning**: Create `/categories/` + 200-char ID or invalid chars (`../evil`).
4. **Non-Admin Category Delete**: Regular signed-in player attempts `delete /categories/lone-wolf`.
5. **Orphan Tournament**: Admin creates `/tournaments/t1` referencing non-existent `categoryId: "missing-cat"`.
6. **Negative Prize Pool / Entry Fee**: Create tournament with `entryFee: -50` or `prizePool: -100`.
7. **Arbitrary Slot Manipulation**: Regular user updates `/tournaments/t1` setting `availableSlots: 999` or changing `prizePool`.
8. **Cross-User Registration Read**: Player A tries `get` or `list` on `/registrations` owned by Player B.
9. **Spoofed Registration Owner**: Player A creates `/registrations/r1` with `userId: "playerB"`.
10. **Invalid Game UID Pattern**: Create registration with `gameUid: "abc-not-digits"`.
11. **Client Timestamp Forgery**: Create registration with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`.
12. **Self-Assigned Admin Entry**: Non-admin tries `setDoc('/admins/' + uid, { enabled: true })`.
