# KARIZMA WORLD Security Specification (Phase 0 TDD)

## 1. Data Invariants

1. **Default Deny**: Every path not explicitly matched is denied for both read and write.
2. **Public Catalog Read, Admin-Only Write**: Public visitors may read `/projects/{projectId}` and `/settings/general`. Only a verified administrator (`request.auth.token.email_verified == true` AND either `/admins/{uid}` exists or the verified bootstrap admin email matches) may create, update, or delete projects or update settings.
3. **Zero Self-Promotion**: `/admins/{adminUid}` denies all client writes (`create`, `update`, `delete`) and denies `list`. Only an authenticated user matching `adminUid` may `get` their own marker document.
4. **No PII Exposure**: Neither `/projects` nor `/settings/general` stores email addresses, phone numbers, or private user fields.
5. **Strict Schema & Bounds**: Every write validates required keys (`hasAll`), disallowed ghost keys (`hasOnly`), field types, string sizes, URL schemes (`http://` or `https://`), enum allowlists, and `request.time` server timestamps.
6. **Immutability**: `ownerId` and `createdAt` on `/projects/{projectId}` can never change after creation.
7. **Path ID Hardening**: Single-document `get`, `create`, `update`, and `delete` enforce `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).

## 2. The "Dirty Dozen" Attack Payloads

1. **Unauthenticated Project Create**: Anonymous visitor posts valid project payload to `/projects/p1`. Expected: `PERMISSION_DENIED`.
2. **Normal Signed-In User Create**: Verified non-admin Google user creates `/projects/p2`. Expected: `PERMISSION_DENIED`.
3. **Unverified Admin Email Spoof**: Token has bootstrap email with `email_verified: false` creating `/projects/p3`. Expected: `PERMISSION_DENIED`.
4. **Admin Self-Registration**: Signed-in user writes `{ enabled: true }` to `/admins/attackerUid`. Expected: `PERMISSION_DENIED`.
5. **Shadow Ghost Field Injection**: Admin creates `/projects/p4` with extra field `isSuperAdmin: true`. Expected: `PERMISSION_DENIED`.
6. **Identity Spoofing on Create**: Admin sets `ownerId: "someoneElse"` on `/projects/p5`. Expected: `PERMISSION_DENIED`.
7. **Immortal Field Tampering**: Admin updates `/projects/p1` changing `createdAt` or `ownerId`. Expected: `PERMISSION_DENIED`.
8. **Client Timestamp Forgery**: Admin creates `/projects/p6` with a past client timestamp instead of `serverTimestamp()`. Expected: `PERMISSION_DENIED`.
9. **XSS / JavaScript Scheme URL**: Admin sets `projectUrl: "javascript:alert(1)"` on `/projects/p7`. Expected: `PERMISSION_DENIED`.
10. **Invalid Category Enum / Value Poisoning**: Admin updates `category: "malware"` or `title: 12345` on `/projects/p1`. Expected: `PERMISSION_DENIED`.
11. **Resource Exhaustion / 1MB String & Poisoned ID**: Admin creates `/projects/a...<200 chars>` or `description` > 800 chars. Expected: `PERMISSION_DENIED`.
12. **Unauthorized Settings Tampering / Admin List Scraping**: Non-admin updates `/settings/general` or lists `/admins`. Expected: `PERMISSION_DENIED`.
