/**
 * KARIZMA WORLD — Firestore Security Rules Verification Spec
 *
 * Documents the 12 adversarial ("Dirty Dozen") test cases from security_spec.md
 * against firestore.rules. Run with @firebase/rules-unit-testing when a local
 * Firebase Emulator Suite is installed:
 *   firebase emulators:exec --only firestore "npx tsx firestore.rules.test.ts"
 */

export interface SecurityCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'ALLOW' | 'PERMISSION_DENIED';
  reason: string;
}

const VALID_PROJECT = {
  title: 'Karizma Studio',
  titleAr: 'استوديو كاريزما',
  description: 'A flagship digital creation studio.',
  descriptionAr: 'استوديو إبداع رقمي رائد.',
  imageUrl: 'https://example.com/cover.jpg',
  projectUrl: 'https://example.com',
  category: 'websites',
  status: 'active',
  featured: true,
  ownerId: 'admin-uid-1',
  createdAt: '<request.time>',
  updatedAt: '<request.time>',
};

export const DIRTY_DOZEN_CASES: SecurityCase[] = [
  {
    id: 1,
    name: 'Unauthenticated project create',
    operation: 'create',
    path: '/projects/p1',
    auth: null,
    payload: VALID_PROJECT,
    expected: 'PERMISSION_DENIED',
    reason: 'Blocked by isSignedIn() and isAdmin().',
  },
  {
    id: 2,
    name: 'Verified non-admin user project create',
    operation: 'create',
    path: '/projects/p2',
    auth: { uid: 'visitor-1', email: 'visitor@example.com', email_verified: true },
    payload: { ...VALID_PROJECT, ownerId: 'visitor-1' },
    expected: 'PERMISSION_DENIED',
    reason: 'Blocked by isAdmin() because email does not match and /admins/visitor-1 does not exist.',
  },
  {
    id: 3,
    name: 'Unverified admin email spoof attack',
    operation: 'create',
    path: '/projects/p3',
    auth: { uid: 'spoof-1', email: 'faridamzil48@gmail.com', email_verified: false },
    payload: { ...VALID_PROJECT, ownerId: 'spoof-1' },
    expected: 'PERMISSION_DENIED',
    reason: 'Blocked by isVerified() requiring request.auth.token.email_verified == true.',
  },
  {
    id: 4,
    name: 'Admin self-registration privilege escalation',
    operation: 'create',
    path: '/admins/attacker-uid',
    auth: { uid: 'attacker-uid', email: 'attacker@example.com', email_verified: true },
    payload: { enabled: true },
    expected: 'PERMISSION_DENIED',
    reason: 'Blocked by allow create, update, delete: if false on /admins/{adminUid}.',
  },
  {
    id: 5,
    name: 'Shadow ghost field injection',
    operation: 'create',
    path: '/projects/p4',
    auth: { uid: 'admin-uid-1', email: 'faridamzil48@gmail.com', email_verified: true },
    payload: { ...VALID_PROJECT, isSuperAdmin: true },
    expected: 'PERMISSION_DENIED',
    reason: 'Blocked by data.keys().hasOnly(allowedKeys) in isValidProject().',
  },
  {
    id: 6,
    name: 'Identity spoofing ownerId on create',
    operation: 'create',
    path: '/projects/p5',
    auth: { uid: 'admin-uid-1', email: 'faridamzil48@gmail.com', email_verified: true },
    payload: { ...VALID_PROJECT, ownerId: 'someone-else' },
    expected: 'PERMISSION_DENIED',
    reason: 'Blocked by incoming().ownerId == request.auth.uid.',
  },
  {
    id: 7,
    name: 'Immortal field tampering on update',
    operation: 'update',
    path: '/projects/p1',
    auth: { uid: 'admin-uid-1', email: 'faridamzil48@gmail.com', email_verified: true },
    payload: { ...VALID_PROJECT, ownerId: 'other-owner' },
    expected: 'PERMISSION_DENIED',
    reason: 'Blocked by incoming().ownerId == existing().ownerId and affectedKeys().hasOnly().',
  },
  {
    id: 8,
    name: 'Client timestamp forgery on create',
    operation: 'create',
    path: '/projects/p6',
    auth: { uid: 'admin-uid-1', email: 'faridamzil48@gmail.com', email_verified: true },
    payload: { ...VALID_PROJECT, createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
    reason: 'Blocked by incoming().createdAt == request.time.',
  },
  {
    id: 9,
    name: 'XSS javascript scheme URL injection',
    operation: 'create',
    path: '/projects/p7',
    auth: { uid: 'admin-uid-1', email: 'faridamzil48@gmail.com', email_verified: true },
    payload: { ...VALID_PROJECT, projectUrl: 'javascript:alert(1)' },
    expected: 'PERMISSION_DENIED',
    reason: 'Blocked by projectUrl.matches("^https?://.+").',
  },
  {
    id: 10,
    name: 'Invalid category enum value poisoning',
    operation: 'update',
    path: '/projects/p1',
    auth: { uid: 'admin-uid-1', email: 'faridamzil48@gmail.com', email_verified: true },
    payload: { category: 'malware', updatedAt: '<request.time>' },
    expected: 'PERMISSION_DENIED',
    reason: 'Blocked by isValidProject() allowlist check on category.',
  },
  {
    id: 11,
    name: 'Oversized description & poisoned document ID',
    operation: 'create',
    path: `/projects/${'a'.repeat(160)}`,
    auth: { uid: 'admin-uid-1', email: 'faridamzil48@gmail.com', email_verified: true },
    payload: { ...VALID_PROJECT, description: 'x'.repeat(1000) },
    expected: 'PERMISSION_DENIED',
    reason: 'Blocked by isValidId(projectId) <= 128 and description.size() <= 800.',
  },
  {
    id: 12,
    name: 'Unauthorized settings mutation and admin list scraping',
    operation: 'list',
    path: '/admins',
    auth: { uid: 'visitor-1', email: 'visitor@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
    reason: 'Blocked by allow list: if false on /admins/{adminUid}.',
  },
];
