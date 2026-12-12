# BarberOS — Barbershop Booking Platform & CMS

A full-stack barbershop landing page, real-time online booking system, digital loyalty program, and white-labeled administration panel (**BarberOS**) built with **Next.js 16**, **Payload CMS 3**, and **PostgreSQL**.

---

## Features

- **CMS-Driven Landing Page (`/`)**: Hero, filterable services catalog, Bento experience grid, editorial lookbook, testimonials, and FAQ accordion — all editable from **BarberOS** (`/admin`) with smooth `motion` animations.
- **Centralized Business Configuration (`BusinessInfo` Global)**: Single source of truth for brand identity, logo, contact info, opening hours, social links, SEO metadata, and loyalty program settings.
- **Real-Time Booking Wizard (`/booking`)**:
  - Multi-step flow (Service & Barber → Date & Slot → Client Details → Confirmation & Google Calendar link).
  - Timezone-aware slot calculation (`America/Guayaquil` by default) respecting barber schedules, days off, existing bookings, exact UTC interval overlap checks, and configurable advance-notice lead time (`BOOKING_MIN_LEAD_TIME_MINUTES`, default 2 hours).
  - Database-level unique partial index (`unique_barber_appointment_slot`) to prevent double-booking race conditions.
- **Email OTP Verification & Trusted Devices**:
  - First-time bookings from a device require a single-use 6-digit email verification code (10-minute expiry, 5-attempt lockout, 60-second resend cooldown, IP rate limiting).
  - Verified devices receive a signed `HttpOnly` cookie valid for 90 days, allowing returning clients to book immediately with pre-filled details.
- **Digital Loyalty Card (`/fidelidad/[token]`)**:
  - Configurable stamp goal (default 5 visits) and reward title in `BusinessInfo`.
  - Anti-abuse crediting: `+1` stamp is automatically credited **only once** when staff marks an appointment as `completed` (protected via `loyaltyCredited`).
  - Automatic post-visit thank-you email containing an embedded visual loyalty card and direct web link.
  - One-tap reward redemption on `/fidelidad/[token]` for authenticated BarberOS staff (`POST /api/loyalty/redeem`).
- **Transactional Emails & Reminders**:
  - Uses **Mailpit** locally (SMTP `127.0.0.1:1025`) and **Resend** in production (`RESEND_API_KEY`).
  - 10-minute pre-appointment reminder cron endpoint (`GET /api/cron/reminders`) protected by `CRON_SECRET`.
- **Dynamic SEO & Privacy Compliance**:
  - Backend-driven `generateMetadata`, Open Graph, Twitter Cards, `robots.txt`, `sitemap.xml`, and Schema.org JSON-LD (`BarberShop` + `FAQPage`).
  - Dynamic Privacy Policy page (`/privacidad`), explicit consent checkbox + `privacyAcceptedAt` audit timestamp, staff-only CRUD restrictions on `Clients` & `Appointments`, cascade appointment erasure on client deletion, and hardened HTTP security headers.
- **White-Labeled Admin Panel (`/admin`)**: Custom **BarberOS** vector logo, favicon, login experience, and dark/gold theme.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack, `output: 'standalone'`)
- **CMS & Admin**: Payload CMS 3.93 (`@payloadcms/next`, `@payloadcms/db-postgres`)
- **Database**: PostgreSQL 16 (with automated `prodMigrations`)
- **Storage**: S3-compatible object storage (`@payloadcms/storage-s3` — MinIO / Silo / Cloudflare R2 / AWS S3)
- **Styling & Motion**: Tailwind CSS v4, `motion`, Phosphor Icons
- **Email**: Nodemailer (`@payloadcms/email-nodemailer`) with Resend (prod) & Mailpit (local)
- **Testing**: Vitest (unit + PostgreSQL integration tests) & Playwright (E2E)

---

## Project Structure

```text
src/
├── app/
│   ├── (frontend)/
│   │   ├── page.tsx                  # Dynamic landing page + JSON-LD
│   │   ├── booking/page.tsx          # Multi-step booking wizard
│   │   ├── fidelidad/[token]/        # Private digital loyalty card
│   │   └── privacidad/page.tsx       # Dynamic privacy policy
│   ├── (payload)/                    # BarberOS Admin (/admin) & Payload API
│   ├── api/
│   │   ├── availability/route.ts     # Real-time slot availability
│   │   ├── booking/appointments/     # Verified booking creation
│   │   ├── booking/otp/              # Email OTP request & verify endpoints
│   │   ├── loyalty/redeem/route.ts   # Staff-authenticated reward redemption
│   │   └── cron/reminders/route.ts   # 10-minute reminder cron handler
│   ├── robots.ts                     # Dynamic robots.txt
│   └── sitemap.ts                    # Dynamic sitemap.xml
├── collections/                      # Users, Clients, Barbers, Services, Appointments, DaysOff, Media
├── globals/                          # BusinessInfo, LandingPage
├── components/                       # Landing, Booking, Loyalty & BarberOS Admin components
├── lib/                              # availability.ts, bookingAuth.ts, loyalty.ts, seo.ts, email.ts
├── migrations/                       # PostgreSQL production migrations
└── scripts/                          # seedLandingPage.ts
```

---

## Local Development

### Prerequisites

- **Node.js 22+**
- **PostgreSQL 16**
- **S3-compatible storage** (e.g. MinIO / `pgsty/silo`)
- **Mailpit** (optional, for inspecting local emails at `http://localhost:8025`)

### Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   ```bash
   cp .env.example .env
   ```

   Edit `.env` for local development (for example, pointing `DATABASE_URL` to `postgresql://payload:password@127.0.0.1:5432/barbershop` and `S3_ENDPOINT` to `http://127.0.0.1:9002`).

3. **Start infrastructure (optional via Docker)**

   ```bash
   docker compose up -d db minio
   ```

4. **Seed default Landing Page & Business Info (optional)**

   ```bash
   npm run seed
   ```

5. **Run the development server**

   ```bash
   npm run dev
   ```

- Public site: `http://localhost:3000`
- Booking wizard: `http://localhost:3000/booking`
- BarberOS Admin: `http://localhost:3000/admin`

---

## Environment Variables

See [`.env.example`](./.env.example) for a full template.

| Variable | Required | Default | Description |
| :--- | :---: | :--- | :--- |
| `NODE_ENV` | Yes | `production` | Runtime environment (`development` / `production`) |
| `PAYLOAD_SECRET` | Yes | — | Cryptographic secret (32+ chars) for Payload & signed cookies |
| `NEXT_PUBLIC_APP_URL` | Yes | `http://localhost:3000` | Public canonical URL (e.g. `https://yourdomain.com`) |
| `NEXT_PUBLIC_BUSINESS_TIMEZONE` | No | `America/Guayaquil` | IANA timezone for slot availability |
| `BOOKING_MIN_LEAD_TIME_MINUTES` | No | `120` | Minimum booking advance notice in minutes (`BOOKING_MIN_LEAD_TIME_HOURS` also supported) |
| `DATABASE_URL` | Yes | — | PostgreSQL connection string |
| `S3_ENDPOINT` | Yes | `http://127.0.0.1:9002` | S3 / MinIO / R2 endpoint |
| `S3_BUCKET` | Yes | `barbershop-media` | Media bucket name |
| `S3_REGION` | No | `us-east-1` | Bucket region |
| `S3_ACCESS_KEY_ID` | Yes | — | S3 access key |
| `S3_SECRET_ACCESS_KEY` | Yes | — | S3 secret key |
| `RESEND_API_KEY` | Prod | — | Resend API key (uses SMTP/Mailpit when unset) |
| `RESEND_DEFAULT_FROM` | Prod | `citas@barbershop.local` | Verified sender email address |
| `RESEND_DEFAULT_FROM_NAME` | No | `Limber Barbershop` | Sender display name |
| `ADMIN_EMAIL` | Yes | `admin@barbershop.local` | Fallback admin notification recipient |
| `SMTP_HOST` / `SMTP_PORT` | Local | `127.0.0.1` / `1025` | Local Mailpit SMTP settings |
| `CRON_SECRET` | Prod | — | Bearer token required by `GET /api/cron/reminders` and `POST /api/cron/demo-reset` in production |
| `MCP_ENABLED` | No | `false` (prod) / `true` (dev) | Enable (`true`) or disable (`false`) the Payload MCP server (`/api/mcp`) and its API Keys collection at runtime |
| `DEMO_MODE` | No | `false` | Enable Demo Mode (suppresses real emails, shows demo credentials on `/admin`, displays booking OTP code, and enables `POST /api/cron/demo-reset`) |
| `DEMO_USER_EMAIL` | No | `demo@stevenrosales.tech` | Protected demo admin email created on reset |
| `DEMO_USER_PASSWORD` | No | `demo123456` | Protected demo admin password created on reset |
| `DEMO_RESET_INTERVAL_LABEL` | No | `cada 6 horas` | Human-readable reset interval shown on the `/admin` login demo card |

---

## Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Next.js + Payload dev server |
| `npm run dev:demo` | Start dev server using `.env.demo` |
| `npm run build` | Build optimized standalone production bundle |
| `npm run start` | Start production server |
| `npm run start:demo` | Start production server using `.env.demo` |
| `npm run test:int` | Run Vitest unit & PostgreSQL integration test suite |
| `npm run test:e2e` | Run Playwright end-to-end tests |
| `npm run migrate` | Execute pending Payload PostgreSQL migrations |
| `npm run seed` | Seed default `BusinessInfo` and `LandingPage` globals |
| `npm run demo:reset` | Wipe and re-seed demo data using `.env.demo` (or `DEMO_MODE=true` env) |
| `npm run generate:types` | Regenerate `src/payload-types.ts` from Payload config |
| `npm run generate:importmap` | Regenerate Payload admin component `importMap.js` |

---

## Deployment (Easypanel / Docker)

The repository includes a multi-stage standalone [`Dockerfile`](./Dockerfile) and automated PostgreSQL production migrations (`prodMigrations`).

### Deploying on Easypanel

1. Create a new project in Easypanel with:
   - **PostgreSQL** service (`db`)
   - **MinIO** service (or external Cloudflare R2 / AWS S3 bucket)
   - **App** service connected to this Git repository using **Build Type: Dockerfile** (`/Dockerfile`)
2. Set the required production environment variables (including `PAYLOAD_SECRET`, `DATABASE_URL`, `NEXT_PUBLIC_APP_URL`, `S3_*`, `RESEND_*`, `ADMIN_EMAIL`, `CRON_SECRET`, and `BOOKING_MIN_LEAD_TIME_MINUTES`).
3. Configure your domain pointing to container port **`3000`** (Easypanel/Traefik handles HTTPS automatically).
4. Deploy — on first boot, Payload automatically runs all PostgreSQL migrations.
5. Visit `https://yourdomain.com/admin` to create the first admin user and populate **Business Info**, **Services**, and **Barbers**.
6. Schedule a cron job every 5 minutes to trigger pre-appointment reminders:

   ```bash
   curl -H "Authorization: Bearer $CRON_SECRET" https://yourdomain.com/api/cron/reminders
   ```

### Deploying with Docker Compose (Standalone VPS)

```bash
cp .env.example .env
# Edit .env with your production credentials and domain
docker compose up -d --build
```

> **Note**: Persistent named Docker volumes (`postgres_data` and `minio_data`) preserve your database and media across redeployments. Avoid running `docker compose down -v` in production.

---

## License

MIT
