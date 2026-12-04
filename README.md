# mutual-web-demo

Visual-only demo of the new look for the Centro de Suboficiales Retirados y Pensionados (Gendarmería Nacional) portal. It mirrors the screens of `mutual-web` but nothing is real: there is no Firebase, no backend and all data is fictional.

- `/` — login. Any bono/documento (socio) or email/password (admin) is accepted.
- `/socio` — socio dashboard: bono, cuotas, premios and last padrón update.
- `/admin` — admin panel: monthly Excel upload (simulated) and a summary of the loaded padrón.

## Development

```bash
npm install
npm run dev
```

## Deploy

Vite static build (`npm run build` → `dist/`). `vercel.json` rewrites every path to `index.html` so client-side routes work on Vercel.
