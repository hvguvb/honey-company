# Nahla

A bilingual Syrian honey showcase using React, TypeScript, Vite, Canvas, SVG, Express and MongoDB.

## Run locally

Use Node.js 22.19 or newer and MongoDB Community Server. From the project directory, run `npm ci` on a fresh checkout, then `npm run dev`.

- Site — http://127.0.0.1:5173
- Dashboard — http://127.0.0.1:5173/admin
- Production preview — run `npm run build` followed by `npm start`.

The server generates a local password in `.local/admin-password.txt` on first start unless you supply `ADMIN_PASSWORD`. Open the file locally to sign in. The dashboard manages four initial sample honeys and an inquiry inbox. Changes appear on the next public page load. Removing a product removes both translations. Visitor messages go to MongoDB and are read in the inbox.

Without a connection string, the server starts a dedicated local MongoDB instance on port 27149. On Windows it checks the default MongoDB 8.2 installation, then the system PATH. The data directory defaults to `%LOCALAPPDATA%/Nahla/mongo` on Windows and `.local/mongo` elsewhere. Keep a single project server running at a time.

## Optional configuration

Create an untracked `.env` at the project root. All options are independent unless hosting publicly.

| Setting | Purpose |
| --- | --- |
| MONGODB_URI | Use an existing MongoDB database instead of starting a local process. Include the database name in the URI. |
| MONGOD_BIN | Set the full path of a local mongod executable. |
| NAHLA_DB_PATH | Override the dedicated data directory. |
| ADMIN_PASSWORD | Set a private password of at least 12 characters. |
| PORT | Override 5173. |
| HOST | Defaults to 127.0.0.1. Public binding requires a production build, a MongoDB URI and admin password. Use HTTPS for secure cookies. |

## Editing the site

- The name, honey varieties, product claims, photography and company story are illustrative. Confirm them with the business before launch.
- The English landing copy is in `index.html`. Arabic translations and interactive sections are in `src/main.tsx`. Public imagery is in `public/`.
- `src/honeys.json` seeds the database once and provides the public catalog when the API is unavailable. Use the dashboard for live product edits.
- `src/jar.ts` projects a rotating cylindrical jar and label into Canvas. Drag, use arrow keys or press Home to reset. The landing animation can be paused, and motion preferences are respected.
- The contact form stores inquiries in the dashboard. WhatsApp and social links can be added once the company provides its accounts.
