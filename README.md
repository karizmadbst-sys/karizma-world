# KARIZMA WORLD

A futuristic, bilingual (English & Arabic RTL) digital project universe built with React, TypeScript, Vite, Tailwind CSS v4, React Router, and Firebase (Google Authentication + Cloud Firestore). Designed to run completely on free-tier infrastructure and deploy cleanly to **Cloudflare Pages**.

## Features

- **Public Directory**: Hero showcase, 4 category universes (Websites, Games, Applications, Tools + Other), Featured Projects section, live search, category filtering, loading/empty/error states, and social footer.
- **Category-Specific CTAs**:
  - Websites → `VISIT WEBSITE`
  - Games → `PLAY NOW`
  - Applications → `VIEW APP`
  - Tools → `OPEN TOOL`
- **Bilingual EN / AR (RTL)**: Instant language switcher translating navigation, categories, statuses, buttons, admin labels, and validation messages.
- **Dark & Light Themes**: Signature deep-black & neon-violet dark mode plus a refined light mode.
- **Mobile-Friendly Admin Dashboard (`/admin`)**:
  - Google Sign-In authentication.
  - Create, edit, and delete projects (with confirmation dialog).
  - Toggle Featured status directly from the project list.
  - Paste an HTTPS cover image URL **or** upload a photo from your phone (auto-compressed client-side to fit within free-tier Firestore limits without requiring paid Firebase Storage).
  - Customize brand tagline and social links (`settings/general`).
- **Hardened Security (`firestore.rules`)**:
  - Public read access for published projects and site settings.
  - Strictly admin-only create/update/delete enforced server-side.
  - Verified email check (`email_verified == true`), strict field schemas, size bounds, URL protocol checks (`http://`/`https://`), immutable `ownerId`/`createdAt`, and server timestamp verification.

## Firestore Data Structure

```text
projects/{projectId}
  title: string
  titleAr?: string
  description: string
  descriptionAr?: string
  imageUrl: string
  projectUrl: string
  category: "websites" | "games" | "applications" | "tools" | "other"
  status: "active" | "coming_soon"
  featured: boolean
  ownerId: string
  createdAt: timestamp
  updatedAt: timestamp

settings/general
  siteName: string
  taglineEn: string
  taglineAr: string
  githubUrl: string
  xUrl: string
  discordUrl: string
  youtubeUrl: string
  instagramUrl: string
  updatedBy: string
  updatedAt: timestamp

admins/{uid}
  enabled: boolean
```

## Authorizing Your Own Admin UID

Write access is **never** granted automatically to the first user who signs in.

1. Open your deployed site and navigate to `/admin`.
2. Sign in with your Google account.
3. If your UID is not yet listed, the page will show your exact **Firebase Auth UID** with a **Copy UID** button.
4. Go to **Firebase Console → Firestore Database** and create a collection named `admins`.
5. Add a document whose **Document ID** is your exact UID, and add a field:
   - `enabled` (boolean): `true`
6. Click **Re-check Access** in `/admin` to unlock the dashboard.
7. *(Optional strict mode)* Open `firestore.rules` and remove the bootstrap email comparison inside `isAdmin()` so authorization checks strictly `/admins/{uid}`, then redeploy rules:
   ```bash
   firebase deploy --only firestore:rules
   ```

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your Firebase project values (optional inside AI Studio, where `firebase-applet-config.json` is auto-provisioned):
   ```bash
   cp .env.example .env
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

## Deploying to Cloudflare Pages

1. Push this repository to GitHub or GitLab.
2. In **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
3. Configure build settings:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. Add environment variables from `.env.example` (`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`, `VITE_FIREBASE_DATABASE_ID`).
5. Add your Cloudflare Pages domain (`*.pages.dev` and any custom domain) to **Firebase Console → Authentication → Settings → Authorized domains**.
6. Deploy `firestore.rules` to your Firebase project via `firebase deploy --only firestore:rules`.

Note: `public/_redirects` is already included so client-side routes (`/admin`, `/category/games`, etc.) resolve correctly on page reload.
