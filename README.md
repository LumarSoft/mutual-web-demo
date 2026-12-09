# mutual-web-demo

New portal for the Centro de Suboficiales Retirados y Pensionados (Gendarmería Nacional), built with Next.js and deployed on Vercel. It uses the same Firebase project and Firestore layout as `mutual-web`.

- `/` — login. Socios enter with bono + documento; admins with email + password (Firebase Auth, plus a document in `admins` with their uid).
- `/socio` — socio dashboard: bono, cuotas, premios and the date of the padrón.
- `/admin` — admin panel: monthly Excel upload, which replaces the whole `users` collection, and a summary of the padrón loaded.

## How data is accessed

The browser never reads Firestore. `firestore.rules` denies every client read and write, and the API routes in `src/app/api` use the Admin SDK with a service account:

- `POST /api/socio` — looks up one bono + documento and returns only that socio's rows.
- `GET /api/padron` — month of the padrón, for the login screen.
- `GET /api/admin/me`, `GET /api/admin/resumen`, `POST /api/admin/padron` — require the Firebase Auth ID token of a user listed in `admins`. The Excel is read in the browser and sent as rows.

Firebase Auth (admin login) is the only Firebase service used from the browser.

## Development

```bash
cp .env.example .env.local   # fill in the Firebase web config
npm install
npm run dev
```

## Deploy

Vercel builds it as a regular Next.js app (`npm run build`). Set every variable from `.env.example` in the Vercel project. `NEXT_PUBLIC_FIREBASE_*` are inlined at build time, so redeploy after changing them; `FIREBASE_SERVICE_ACCOUNT` is read by the API routes and must be marked Sensitive.

Publish `firestore.rules` (Firebase console > Firestore > Rules, or `firebase deploy --only firestore:rules`) once no old client that reads Firestore directly is in use.
