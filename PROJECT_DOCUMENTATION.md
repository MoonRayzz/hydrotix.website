# 🌿 HydroTix Web Admin - Comprehensive Documentation

Welcome to the technical documentation for **HydroTix Web Admin** (internally referred to as **HydroSense**). This platform is a high-precision IoT dashboard designed for scientific hydroponic monitoring and automated system management.

---

## 🚀 Project Overview

**HydroTix Web Admin** is a Next.js-based web application that serves as the central control hub for HydroSense IoT devices. It provides real-time monitoring of hydroponic parameters, device lifecycle management, and system-wide configurations.

- **Objective**: Bridging scientific precision with organic nature through real-time data and automation.
- **Primary Users**: System Administrators and Precision Farmers.

---

## 🛠 Tech Stack

The application is built using a modern, high-performance stack:

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 16 (App Router) |
| **Language** | TypeScript |
| **Frontend Library** | React 19 |
| **Styling** | Tailwind CSS 4, CSS Variables, Lucide Icons |
| **Components** | Radix UI, Custom Shadcn-like components |
| **Backend/DB** | Firebase (Firestore, Authentication, Storage) |
| **Animations** | Framer Motion |
| **Charts** | Chart.js, React-chartjs-2 |

---

## 📁 Project Structure

```text
web_hydrotix/
├── src/
│   ├── app/                # Next.js App Router (Pages & Layouts)
│   │   ├── analytics/      # Data visualization and trends
│   │   ├── devices/        # Device management & details
│   │   ├── login/          # Authentication pages
│   │   ├── logs/           # System & Audit logs
│   │   ├── provisioning/   # New device onboarding
│   │   ├── settings/       # System & User settings
│   │   └── ...             # Other modules (OTA, Notifications, etc.)
│   ├── components/
│   │   ├── dashboard/      # Dashboard-specific widgets (SensorCard, etc.)
│   │   ├── layout/         # AppShell, Navigation, Sidebar
│   │   ├── providers/      # Context providers (Auth, etc.)
│   │   └── ui/             # Reusable primitive UI components
│   ├── lib/
│   │   ├── firebase.ts     # Firebase Client SDK initialization
│   │   ├── firebase-admin.ts # Firebase Admin SDK initialization
│   │   ├── firestore-service.ts # Core business logic & DB operations
│   │   └── utils.ts        # Helper functions (CN, formatting)
├── public/                 # Static assets (images, icons)
├── .env.local              # Environment variables (API Keys)
└── firebase_service.json   # Firebase Admin Service Account (Sensitive)
```

---

## 🔐 Authentication & Security

The platform uses **Firebase Authentication** for user management.

- **Session Management**: Handled via `AuthProvider` using `onAuthStateChanged`.
- **Protected Routes**: Navigation is gated based on the user's authentication state.
- **Roles**: Supports `Admin` and `User` roles (defined in Firestore `users` collection).

---

## 📊 Database Schema (Firestore)

The system relies heavily on Firestore for real-time updates.

### 1. `devices` (Collection)
Stores IoT device metadata.
- `id`: Unique Device ID (usually MAC-based or UUID).
- `name`: Human-readable name.
- `status`: `online` | `offline`.
- `relays`: Object containing actuator states (`pumpCirculation`, `aerator`, `growLight`).
- **Sub-collections**:
    - `readings`: Historical sensor data (`ph`, `tds`, `waterTemp`, `humidity`, etc.).
    - `schedules`: Active automation schedules for actuators.

### 2. `users` (Collection)
User profiles and permissions.
- `role`: `Admin` | `User`.
- `fullName`, `email`, `phone`, `location`.
- `isActive`: Boolean status.

### 3. `alerts` (Collection)
Real-time system warnings.
- `severity`: `critical` | `warning`.
- `status`: `unread` | `read` | `resolved`.
- `parameter`: The sensor that triggered the alert (e.g., "ph").

### 4. `ota_releases` (Collection)
Firmware version management for IoT devices.
- `version`, `type` (stable/beta), `downloadUrl`.

---

## 🔑 Key Configurations & API Keys

> [!WARNING]
> **Security Notice**: These keys are sensitive. Do not share them in public repositories.

### Firebase Configuration (`.env.local`)
| Key | Value |
| :--- | :--- |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | `AIzaSyCw0zG-J68tPYvSNzHOp1vwGlxjl0U17TE` |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | `hydrotix-e2b66` |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | `hydrotix-e2b66.firebaseapp.com` |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | `1:88780890070:web:330d915db613e80a678e77` |

### Firebase Admin Credentials
The project uses a Service Account for administrative tasks (found in `firebase_service.json`).
- **Client Email**: `firebase-adminsdk-fbsvc@hydrotix-e2b66.iam.gserviceaccount.com`
- **Private Key**: Encrypted and stored in `.env.local` as `FIREBASE_PRIVATE_KEY`.

---

## 💡 Important Logic & Services

### Real-time Subscriptions
Found in `src/lib/firestore-service.ts`:
- `subscribeToDevices`: Listens for global device status changes.
- `subscribeToLatestReading`: Listens for the newest sensor data from a specific device.
- `subscribeToAlerts`: Real-time notification of system issues.

### Device Provisioning
- Processed via `provisionDevice` function.
- Automatically initializes default relay states and configuration.

### OTA (Over-The-Air) Updates
- Managed through the `ota` module.
- Allows pushing firmware files to specific device groups based on versioning.

---

## 🎨 Design System

- **Mode**: Forced Dark Mode for a premium, high-tech aesthetic.
- **Typography**:
    - **Serif**: `DM Serif Display` (Headings).
    - **Sans**: `Geist` / `Plus Jakarta Sans` (Body).
    - **Mono**: `JetBrains Mono` (Technical data).
- **Colors**: Uses Material Design 3 naming conventions (`surface-container`, `primary-fixed`, `on-surface-variant`).

---

## 🛠 Maintenance & Development

### Running the Project
```bash
npm run dev
```

### Building for Production
```bash
npm run build
npm start
```

### Deployment
Optimized for **Vercel** or any Node.js environment. Ensure all `NEXT_PUBLIC_*` environment variables are configured in the CI/CD pipeline.

---
*Generated on 2026-05-16 | HydroTix Engineering Team*
