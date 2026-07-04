# SMM Panel - Social Media Marketing Platform

A full-featured SMM (Social Media Marketing) panel built with Next.js 14, TypeScript, Tailwind CSS, and Prisma. Deploy to Vercel in minutes.

## Features

- **User Dashboard** - Balance overview, quick stats, recent orders
- **Order System** - Browse services by category, place orders, track status
- **Add Funds** - Stripe, PayPal, Crypto, Manual bank transfer
- **Reseller API** - Full REST API (v2) for programmatic access
- **Admin Panel** - Manage services, orders, users, payments, providers
- **Support Tickets** - Create and manage tickets with messaging
- **Provider Integration** - Connect to external SMM API providers
- **Auto Order Processing** - Cron-based order fulfillment and status updates

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Database:** PostgreSQL + Prisma ORM
- **Auth:** NextAuth.js (JWT)
- **Payments:** Stripe
- **Deployment:** Vercel

## Quick Start

### 1. Clone and Install

```bash
git clone <your-repo>
cd smm-panel
npm install
```

### 2. Set Up Environment Variables

```bash
cp .env.example .env
```

Edit `.env` with your values:
- `DATABASE_URL` - PostgreSQL connection string (Vercel Postgres, Supabase, or Neon)
- `NEXTAUTH_SECRET` - Random secret string
- `NEXTAUTH_URL` - Your domain (http://localhost:3000 for dev)
- `STRIPE_SECRET_KEY` - From Stripe dashboard
- `STRIPE_WEBHOOK_SECRET` - From Stripe webhooks

### 3. Set Up Database

```bash
npx prisma db push
npx prisma generate
npm run db:seed
```

### 4. Run Development Server

```bash
npm run dev
```

Open http://localhost:3000

### Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@smmstore.com | admin123 |
| User | user@example.com | user123 |

## Deploy to Vercel

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-github-repo>
git push -u origin main
```

### 2. Import to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click "New Project" → Import your GitHub repo
3. Add Environment Variables (from .env.example)
4. Deploy!

### 3. Set Up Database

Option A: **Vercel Postgres** (recommended)
- Go to your Vercel project → Storage → Create Database
- It auto-adds `DATABASE_URL` to your env vars

Option B: **Supabase / Neon / PlanetScale**
- Create a database and copy the connection string
- Add as `DATABASE_URL` in Vercel env vars

### 4. Run Migrations

After first deploy, run:
```bash
npx prisma db push
npm run db:seed
```

Or use Vercel CLI:
```bash
vercel env pull
npx prisma db push
```

### 5. Set Up Stripe Webhook

1. In Stripe Dashboard → Webhooks → Add endpoint
2. URL: `https://your-domain.vercel.app/api/payments/webhook`
3. Events: `checkout.session.completed`, `checkout.session.expired`
4. Copy webhook secret → add as `STRIPE_WEBHOOK_SECRET` in Vercel

### 6. Cron Jobs (Auto Order Processing)

The `vercel.json` configures a cron job that runs every 2 minutes to:
- Send pending orders to external providers
- Update order statuses from providers
- Handle partial refunds

> Note: Cron jobs require Vercel Pro plan. On free plan, you can trigger manually.

## Project Structure

```
smm-panel/
├── prisma/              # Database schema & seed
├── src/
│   ├── app/
│   │   ├── (auth)/      # Login, Register, Forgot Password
│   │   ├── (dashboard)/ # All dashboard pages
│   │   │   ├── admin/   # Admin panel pages
│   │   │   └── ...      # User pages
│   │   └── api/         # API routes
│   │       ├── admin/   # Admin endpoints
│   │       ├── v2/      # Public reseller API
│   │       └── ...      # User endpoints
│   ├── components/      # UI components
│   ├── lib/             # Utilities, auth, prisma, providers
│   └── middleware.ts    # Route protection
├── vercel.json          # Vercel config + cron
└── package.json
```

## API Documentation

The reseller API is available at `/api/v2`. All requests use POST with JSON body.

### Authentication
Include `"key": "YOUR_API_KEY"` in every request.

### Endpoints

| Action | Description |
|--------|-------------|
| `services` | List all available services |
| `add` | Create a new order |
| `status` | Check order status |
| `balance` | Check account balance |
| `cancel` | Cancel an order |

See the in-app API Docs page for full examples.

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| DATABASE_URL | Yes | PostgreSQL connection string |
| NEXTAUTH_SECRET | Yes | Random secret for JWT |
| NEXTAUTH_URL | Yes | Your app URL |
| STRIPE_SECRET_KEY | For payments | Stripe secret key |
| STRIPE_WEBHOOK_SECRET | For payments | Stripe webhook secret |
| CRON_SECRET | Optional | Protect cron endpoint |

## License

MIT
