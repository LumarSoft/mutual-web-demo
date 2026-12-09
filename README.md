# mutual-web-demo

New portal for the Centro de Suboficiales Retirados y Pensionados (Gendarmería Nacional), built with Next.js and deployed on Vercel. It uses the same Firebase project and Firestore layout as `mutual-web`, so both systems read and write the same data.

- `/` — login. Socios enter with bono + documento (looked up in the `users` collection); admins with email + password (Firebase Auth, and a document in `admins` with their uid).
- `/socio` — socio dashboard: bono, cuotas, premios and the date of the padrón.
- `/admin` — admin panel: monthly Excel upload, which replaces the whole `users` collection, and a summary of the padrón loaded.

## Development

```bash
cp .env.example .env.local   # fill in the Firebase web config
npm install
npm run dev
```

## Deploy

Vercel builds it as a regular Next.js app (`npm run build`). The `NEXT_PUBLIC_FIREBASE_*` variables from `.env.example` must be set in the Vercel project: they are inlined at build time, so redeploy after changing them.
