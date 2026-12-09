# ServiceHub Mobile Client

Native cross-platform mobile application engineered with React Native 0.86 and Expo SDK 57. Provides dedicated mobile client experiences for Customers and Service Specialists with hardware-secured session storage and network diagnostic telemetry.

---

## 1. Architectural Topology

The mobile client communicates directly with the authoritative Express.js backend gateway using typed REST contracts.

```
                      +---------------------------------------+
                      |         Mobile Client Runtime         |
                      |         (Expo SDK 57 / React 19)      |
                      +-------------------+-------------------+
                                          |
        +---------------------------------+---------------------------------+
        |                                                                   |
        v                                                                   v
+---------------+                                                   +---------------+
| Customer Flow |                                                   | Provider Flow |
| City / Booking|                                                   | Dispatch/OTP  |
+-------+-------+                                                   +-------+-------+
        |                                                                   |
        +---------------------------------+---------------------------------+
                                          |
                                          v
                      +---------------------------------------+
                      |      Secure Credential Layer          |
                      |   (expo-secure-store Keystore)        |
                      +-------------------+-------------------+
                                          |
                                          v
                      +---------------------------------------+
                      |      Diagnostic Telemetry Probe       |
                      |   (Latency, Endpoint Health Check)    |
                      +-------------------+-------------------+
                                          | HTTPS / REST
                                          v
                      +---------------------------------------+
                      |       ServiceHub API Gateway          |
                      |      (Node.js / Express :5000)        |
                      +-------------------+-------------------+
                                          |
                                          v
                      +---------------------------------------+
                      |       MongoDB Atlas Cloud Store       |
                      +---------------------------------------+
```

---

## 2. Technical Stack Specification

| Component | Library / Framework | Version | Functional Scope |
| :--- | :--- | :--- | :--- |
| Framework | Expo SDK | `57.0.25` | Native build tooling, Metro bundler, and runtime |
| Core Runtime | React Native | `0.86.3` | Native view hierarchy and bridge coordination |
| Engine | React | `19.2.3` | Component state, hooks, and lifecycle management |
| Security | `expo-secure-store` | `57.0.4` | Hardware keystore/keychain encrypted token cache |
| Safe Layout | `react-native-safe-area-context`| `5.7.0` | Notch and device bezel dynamic inset handling |
| Iconography | `@expo/vector-icons` | `15.0.2` | Clean vector iconography across tab navigation |

---

## 3. Workflow Specifications

### 3.1 Customer Experience Matrix

| Screen Surface | Route Scope | Primary User Operations |
| :--- | :--- | :--- |
| Explore | `/explore` | City selector (6 metropolitan hubs), service category search, active booking reminder. |
| Catalog | `/services/:id` | Transparent inclusions/exclusions, 30-day warranty terms, verified star ratings. |
| Checkout | `/book` | Doorstep address selection, 7-day slot scheduler, price breakdown (GST 18% + insurance). |
| Bookings | `/bookings` | Status progression stepper, reschedule modal, review submission, completion OTP. |
| AI Support | `/assistant` | Nova AI assistant with English/Hindi queries and direct booking action cards. |

### 3.2 Specialist Operations Matrix

| Screen Surface | Route Scope | Operational Function |
| :--- | :--- | :--- |
| Job Queue | `/jobs` | Real-time dispatch feed, duty toggle (Online/Offline), active assignments. |
| Navigation | `/jobs/:id` | Deep linking to Google Maps for turn-by-turn doorstep directions. |
| Contact | `/jobs/:id` | One-touch masked dialing (`tel:`) to reach the customer. |
| Verification | `/jobs/:id/verify` | 4-digit completion OTP modal verifying customer sign-off and releasing escrow funds. |
| Settlement | `/earnings` | Weekly ledger breakdown (85% net specialist payout / 15% platform commission). |

---

## 4. Diagnostic Network Tool

The application includes an integrated network probe accessible via the Heartbeat Action in the top navigation bar.

| Capability | Diagnostic Purpose |
| :--- | :--- |
| Latency Measurement | Records round-trip latency (ms) against the active backend server. |
| Health Verification | Executes a ping against the `/health` endpoint to verify database connectivity. |
| Endpoint Resolution | Displays the resolved authoritative API base URL to prevent staging misconfigurations. |

---

## 5. Development Runbook

### Step 1: Install Dependencies
```bash
cd mobile
npm install
```

### Step 2: Configure Environment

Create `mobile/.env` and assign the API target:

```env
# Remote backend or tunnel endpoint
EXPO_PUBLIC_API_URL=https://api-uat.yourcompany.com/api/v1
```

### Step 3: Launch Metro Bundler

#### Local Network / Simulator Execution
```bash
npm start
```
- Press `a` to launch in Android Studio Emulator.
- Press `i` to launch in Xcode iOS Simulator.
- Scan the terminal QR code using Expo Go on a physical device connected to the same Wi-Fi network.

#### Remote Tunnel Execution (Cellular Data / External Network)
If the testing device is on a separate network or cellular data:
```bash
npm run start:tunnel
```
Starts the Metro bundler over an ngrok tunnel, allowing physical devices anywhere to load the application bundle over the internet.
