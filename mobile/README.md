# ServiceHub Enterprise Mobile Application

## Architecture Overview

ServiceHub Mobile is built with **Expo SDK 57 (React Native 0.86, React 19)** and interfaces directly with the authoritative **ServiceHub Express / Node.js Backend API**.

```
                   ┌─────────────────────────────┐
                   │   MongoDB Atlas / Replica   │
                   └──────────────▲──────────────┘
                                  │
                   ┌──────────────┴──────────────┐
                   │    Express Backend API      │
                   │    (Single Source of Truth) │
                   └──────────────▲──────────────┘
                                  │
                 ┌────────────────┴────────────────┐
                 │                                 │
                 ▼                                 ▼
         ┌───────────────┐                 ┌───────────────┐
         │ React Web App │                 │Expo Mobile App│
         └───────────────┘                 └───────────────┘
```

Both Web and Mobile share identical:
- **Authentication & RBAC**: Customer, Provider, Admin / Super Admin
- **Authoritative Booking Lifecycle**: Multi-step scheduling, cancellation policies, reschedule windows
- **Escrow Handover & Completion OTP**: 4-digit doorstep verification
- **85/15 Specialist Financial Model**: 85% specialist net payout / 15% platform commission
- **Nova AI Conversational Engine**: Typo tolerance, bilingual English/Hindi, service recommendations
- **Doorstep Protection & Guarantees**: ₹10,000 property damage cover & 30-day free rework warranty

---

## Remote Physical Device Development (No LAN / Localhost Dependency)

When testing on a physical phone (e.g. **Realme Narzo 70 Pro**) over cellular data (4G/5G) or isolated corporate Wi-Fi:
- The phone **cannot** reach `localhost:5000` or private `192.168.x.x` LAN IPs.
- Development uses **two independent tunnels**:
  1. **Cloudflare Tunnel**: Exposes the local Express API to a public HTTPS URL.
  2. **Expo Tunnel**: Exposes the local Metro bundler via ngrok for Expo Go over the Internet.

```
       Realme Narzo 70 Pro
         (4G / 5G / Wi-Fi)
          │            │
          │ Expo Go    │ HTTPS API Requests
          ▼            ▼
     Expo Tunnel   Cloudflare Tunnel
          │            │
          ▼            ▼
     Local Metro   Local Express API (port 5000)
                       │
                       ▼
                    MongoDB
```

---

## Step-by-Step Development Setup (Windows)

### Terminal 1: Start Express Backend
```powershell
cd c:\Users\Admin\Desktop\service\backend
npm run dev
```
*Backend runs at `http://localhost:5000`.*

### Terminal 2: Start Cloudflare Tunnel
If `cloudflared` is not yet installed on Windows:
```powershell
winget install --id Cloudflare.cloudflared
```
Launch the quick tunnel exposing port 5000:
```powershell
cloudflared tunnel --url http://localhost:5000
```
*Copy the generated HTTPS URL, e.g.:*
`https://your-tunnel-name.trycloudflare.com`

### Terminal 3: Configure Environment & Start Expo Tunnel
Create or update `mobile/.env`:
```env
EXPO_PUBLIC_API_URL=https://your-tunnel-name.trycloudflare.com/api/v1
```

Start Expo with the `--tunnel` flag:
```powershell
cd c:\Users\Admin\Desktop\service\mobile
npm run start:tunnel
```

### Terminal 4: Scan on Physical Phone (Realme Narzo 70 Pro)
1. Open **Expo Go** on Android.
2. Scan the terminal QR code.
3. The mobile app loads over the Expo Tunnel, and all API calls route securely through Cloudflare HTTPS to your local backend.

---

## Diagnostic Network Tool

Tap the **Pulse / Heartbeat Icon** in the top navigation bar of any screen to open the **Diagnostic Network Probe**:
- Tests candidate backend URLs
- Shows real-time round-trip latency (ms)
- Confirms database connectivity (`/health`)
- Displays currently resolved authoritative API endpoint

---

## Role-Based Workflows

### 1. Customer Experience
- **Explore Tab**: Live city selector (Bengaluru, Delhi NCR, Mumbai, Hyderabad, Pune, Chennai), category pills, instant search, active appointment card, ₹10,000 protection guarantee banner, curated service catalog.
- **Service Detail**: Complete inclusions, exclusions, 30-day warranty policy, verified customer reviews, floating "Book Service" CTA.
- **Multi-Step Booking**:
  1. Doorstep address selection or inline address creator
  2. 7-day date selector & standard time slot picker
  3. Authoritative price breakdown (GST 18%, free ₹10,000 insurance)
  4. Payment method: Cash on Delivery / Pay after service vs. Online Razorpay Escrow
- **Bookings Tab**: Categorized filters (ALL, ACTIVE, COMPLETED, CANCELLED), live status stepper, completion OTP display, Reschedule modal, Cancel modal, Review modal, and Razorpay payment modal.
- **Nova AI Assistant Tab**: Conversational queries in English or Hindi, suggestion pills, interactive service recommendation cards with direct "Book Now" actions.
- **Notifications**: Real-time updates, read/unread filters, mark all read.
- **Support Center**: Toll-free emergency call (`1800-737-8423`), email ticket submission, ticket status tracking.
- **Profile & Preferences**: Dark/Light mode toggle, saved addresses, diagnostic probe, secure logout.

### 2. Provider / Specialist Workforce
- **Jobs Tab**: Online/Offline duty toggle (`PATCH /providers/status`), today's active assignments, gross volume vs. net 85% specialist earnings.
- **Job Detail & Verification**:
  - Customer contact with one-touch dial (`tel:`)
  - Doorstep navigation with Google Maps link
  - Authoritative 85% specialist payout vs. 15% platform commission breakdown
  - Deterministic status progression: `ACCEPTED` → `ON_THE_WAY` → `IN_PROGRESS` → `COMPLETED`
  - 4-digit completion OTP verification dialog releasing escrow funds
- **Earnings & Escrow Ledger**: Detailed receipts for all completed jobs, gross amount, 15% platform deduction, net specialist payout, Monday auto-disbursement schedule.
- **Performance & Quality**: 0-100 ServiceHub Specialist Score, on-time arrival rate, completion rate, zero rework claims record, priority dispatch guidelines.
- **Specialist Profile**: Biometric Aadhaar & police clearance badges, accredited trade skills, weekly settlement bank account details.

### 3. Enterprise Operations / Admin
- **System Health Monitor**: Live ping, latency probe, backend status.
- **Operational Metrics**: Active dispatches, completed jobs, dead-letter queue (DLQ) status, Aadhaar clearance rate.
- **Live Booking Telemetry**: Stream of recent bookings with status and timestamps.

---

## Environment Variables Reference

| Variable Name | Purpose | Example |
|---|---|---|
| `EXPO_PUBLIC_API_URL` | Cloudflare tunnel or staging backend API base URL | `https://xxxx.trycloudflare.com/api/v1` |

*Note: Never place private secrets (JWT secrets, payment private keys, database credentials) inside the mobile application. All business rules and authorization checks are enforced authoritatively by the backend.*
