# Kovai Cars — Black & Red Showroom + SMTP Backend

A uniquely designed **Obsidian Black & Crimson Red** automobile discovery, enquiry, and showroom management platform built for **Kovai Cars (Coimbatore, Tamil Nadu)** using **React + Vite**, **Express**, and **Nodemailer SMTP**.

## Key Features

- **Bold Black & Red Visual System** — `Syne` display typography, `Inter` body text, `JetBrains Mono` telemetry/pricing, subtle carbon-fiber micro-grid, crimson laser scanline, frosted glass navbar, and chamfered racing CTA buttons.
- **Custom Footer with Embedded Google Map** — Features the exact `Trend Code Technology` Google Maps iframe embed inside a dark-framed showroom locator card, Quick Links, Explore filters, Customer/Admin login links, showroom hours, and a live SMTP status badge.
- **Complete Multi-Page Experience**:
  - **Home** — Cinematic hero showcase, spotlight card, brand/budget/fuel quick search, featured cars, test drive banner, Why Kovai Cars, and Sell Your Car CTA.
  - **Buy Cars Catalogue** — Keyword search, 5 auto-generated filters (Brand, Fuel, Transmission, Body Type, Budget), 4 sort options, live result count, and Reset.
  - **Vehicle Details** — Full specification grid, Enquire Now (pre-filled SMTP contact form), and Request Test Drive modal.
  - **Sell Your Car** — Valuation request form supporting Petrol, Diesel, Electric, Hybrid, and CNG with SMTP alert dispatch.
  - **Services & About Us** — Six service cards plus company story, mission, vision, and values.
  - **Auth & Protected Admin Dashboard** — Customer signup/login with show/hide password, demo admin login (`admin@kovaicars.in` / `admin123`), protected `/admin` route, full vehicle CRUD, Enquiries, Test Drives (with Pending/Confirmed toggle), Sell Requests, and **SMTP Diagnostics & Live Test**.
- **Real SMTP Email Server (`server/`)** — Branded black-and-red HTML email templates + plain text fallback + optional customer auto-replies for:
  - `POST /api/contact`
  - `POST /api/test-drive`
  - `POST /api/sell-car`
  - `GET /api/smtp/status`
  - `POST /api/smtp/verify`
  - `POST /api/smtp/test`

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure SMTP credentials:
   - Copy `.env.example` to `.env`:
     ```bash
     cp .env.example .env
     ```
   - Fill in `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM_EMAIL`, and `ADMIN_EMAIL`.
   - For **Gmail**, enable 2-Step Verification and generate a **16-character App Password** for `SMTP_PASS`.
3. Run both the frontend and SMTP backend together:
   ```bash
   npm run dev:all
   ```
   - Frontend: `http://localhost:5173`
   - SMTP API: `http://localhost:5000`
4. Or run a production build served by Express:
   ```bash
   npm run build
   npm start
   ```

> **Note:** Even before `.env` is configured, all forms work smoothly—requests are saved in `localStorage` under the Kovai Cars keys (`Kovai Users`, `Kovai Cars`, `Kovai Enquiries`, `Kovai TestDrives`, `Kovai SellRequests`, `Kovai AdminLoggedIn`, `Kovai LoggedInUser`) and the UI clearly shows *Simulated* mode until live SMTP credentials are added.

## Admin Demo Credentials

- **Email:** `admin@kovaicars.in`
- **Password:** `admin123`
