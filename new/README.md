# Inventory Tracker

Inventory management and theft prevention for boutique stores. Workers scan
item barcodes/QR codes with their phone camera to check items out instantly;
the owner gets an email alert every time, and manages inventory, pricing,
worker accounts, and settings from a PIN-protected Owner Portal.

## Tech Stack

- **Frontend:** React (Create React App), React Router, Axios
- **Backend:** Node.js, Express, MongoDB (Mongoose)
- **Email:** SendGrid
- **Auth:** JWT (separate tokens for login session and Owner PIN session)

## How It Works

- **Login page** — sign in with email/password, or create a new **store
  owner** account. Workers do not self-register; the owner creates worker
  logins from the Owner Portal → Workers tab.
- **Worker Portal** — opens the device camera, scans a barcode/QR code, and
  instantly checks the item out (stock −1). The owner is emailed immediately.
- **Owner Portal** — unlocked with a 6-digit PIN (separate from the owner's
  password) for quick in-store access. Includes:
  - Dashboard: total items, units in stock, sales today, out-of-stock and
    low-stock alerts, today's scan activity log.
  - Inventory: add/edit/delete items, prices, stock, categories.
  - Workers: create/disable/delete worker accounts.
  - Settings: change the PIN, change the notification email, switch
    light/dark theme, edit store name & low-stock threshold.

## Project Structure

```
inventory-tracker/
├── backend/
│   ├── config/db.js          MongoDB connection
│   ├── middleware/           auth + error handling
│   ├── models/                Owner, Worker, Item, ScanLog
│   ├── routes/                auth, items, scan, dashboard, settings, workers
│   ├── utils/                 email (SendGrid), JWT helpers, seed script
│   └── server.js              Express app entry point
├── frontend/
│   └── src/
│       ├── api/client.js      Axios instance w/ auth interceptors
│       ├── context/AuthContext.js
│       ├── components/        OwnerLayout, ItemModal, RouteGuards
│       ├── pages/              Login, OwnerPinGate, WorkerPortal, Dashboard, Inventory, Workers, Settings
│       └── styles/global.css  Theme variables (light/dark)
└── render.yaml                Optional Render blueprint
```

## 1. Local Setup

### Prerequisites
- Node.js 18+
- A free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster (or local MongoDB)
- A free [SendGrid](https://sendgrid.com) account with a verified sender email

### Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env`:

| Variable | Description |
|---|---|
| `MONGO_URI` | Your MongoDB Atlas connection string |
| `JWT_SECRET` / `OWNER_JWT_SECRET` | Long random strings (generate with `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`) |
| `CLIENT_ORIGIN` | `http://localhost:3000` for local dev |
| `SENDGRID_API_KEY` | From SendGrid → Settings → API Keys |
| `SENDGRID_FROM_EMAIL` | Must match a verified Sender Identity in SendGrid |
| `SEED_OWNER_EMAIL` / `SEED_OWNER_PASSWORD` / `SEED_OWNER_PIN` | Used once by the seed script below |

Create your first owner account, then start the server:

```bash
npm run seed     # creates the owner account from SEED_* vars
npm run dev      # starts the API on http://localhost:5000
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env   # REACT_APP_API_URL=http://localhost:5000/api
npm start               # opens http://localhost:3000
```

Log in with the email/password from `SEED_OWNER_*`, then enter the PIN to
reach the Owner Portal. Create worker accounts from the Workers tab — workers
log in with those credentials and land directly in the scanner.

> **Note on camera access:** Most browsers only allow camera access (needed
> for scanning) over `https://` or on `localhost`. Local development on
> `localhost` works fine; once deployed, your domain will have HTTPS by
> default on both Vercel and Render.

## 2. Deployment

### Backend → Render

1. Push this repo to GitHub.
2. In Render, choose **New → Web Service**, connect the repo, and set the
   **Root Directory** to `backend`.
3. Build command: `npm install`. Start command: `npm start`.
4. Add the same environment variables from `backend/.env.example` in the
   Render dashboard (Environment tab). Set `CLIENT_ORIGIN` to your eventual
   Vercel URL (you can update this after step 3 below).
5. Deploy. Run the seed script once via Render's Shell tab: `npm run seed`.

(A `render.yaml` blueprint is included at the repo root if you prefer
"New → Blueprint" instead of manual setup.)

### Frontend → Vercel

1. In Vercel, **Add New Project**, import the same repo, set **Root
   Directory** to `frontend`.
2. Framework preset: Create React App (auto-detected).
3. Add environment variable `REACT_APP_API_URL` = `https://your-backend.onrender.com/api`.
4. Deploy.
5. Go back to Render and update `CLIENT_ORIGIN` to your Vercel URL
   (e.g. `https://inventory-tracker.vercel.app`), then redeploy the backend
   so CORS allows requests from your live frontend.

### Custom Domain

- **Vercel:** Project → Settings → Domains → add your domain, then update
  your DNS records (CNAME or A record) as instructed by Vercel.
- **Render:** Service → Settings → Custom Domains → add your API subdomain
  (e.g. `api.yourdomain.com`) and update DNS as instructed.
- After both are live on your domain, update `CLIENT_ORIGIN` (Render) and
  `REACT_APP_API_URL` (Vercel) to the final domain names and redeploy both.

## 3. Security Notes

- Passwords and PINs are hashed with bcrypt; raw values are never stored or logged.
- The Owner Portal requires **both** a logged-in owner session **and** a
  separate, shorter-lived PIN token — a stolen worker token can never reach
  owner data, and the PIN session expires independently of login.
- `helmet`, rate limiting, and MongoDB input sanitization are enabled by
  default in `server.js`.
- CORS is locked to the explicit `CLIENT_ORIGIN` origin(s) — update this
  whenever your frontend domain changes.
- Rotate `JWT_SECRET`/`OWNER_JWT_SECRET` and your SendGrid API key
  periodically, and never commit `.env` files (already in `.gitignore`).

## 4. Common Issues

| Problem | Likely Fix |
|---|---|
| Camera won't open | Must be on HTTPS or `localhost`; check browser camera permissions |
| "Not allowed by CORS" | `CLIENT_ORIGIN` on the backend doesn't match your frontend's exact URL |
| Scan emails not arriving | Verify `SENDGRID_FROM_EMAIL` is a verified Sender Identity in SendGrid, check spam folder |
| 401 errors after deploy | Frontend `REACT_APP_API_URL` is wrong/missing `/api`, or env var wasn't redeployed |

## License

This project is provided as-is for your own use and customization.
