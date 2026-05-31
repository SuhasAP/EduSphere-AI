# EduSphere AI – Smart Student Management System

EduSphere AI is a production-ready, enterprise-grade university ERP and student information dashboard designed to match modern SaaS aesthetics (Stripe, Linear, Notion). It combines Next.js 15 analytics platforms with offline-capable Flutter mobile check-in utilities.

---

## 🌟 Key Architecture Features

### 1. Web Analytics Hub (Next.js 15 & Recharts)
* **Interactive KPI Boards**: Real-time telemetry monitoring student enrollment, placement success percentages, and outstanding invoicing dues.
* **AI Insights Workspace**: Natural Language Search parser. Administrators type queries like *"Show unplaced students with CGPA > 8.5"* to instantly compile records.
* **Dynamic QR Generation**: Projects auto-refreshing security tokens for student check-ins.

### 2. Cross-Platform Mobile Client (Flutter Material 3)
* **QR Check-in Scanner**: Camera viewport checking credentials against class tokens. Simulates successfully in emulators via quick bypass.
* **Offline Synchronization**: Instant dashboard cached lookups utilizing SharedPreferences/Firestore Offline registers.
* **Biometric Auth Preset**: Safe authentication and session handling loops.

### 3. Serverless Integration Layer (Firebase & Role-Based Rules)
* **Custom Security Rules**: Firestore and Cloud Storage locks isolating student metrics, resume sheets, and audit logs.
* **Granular RBAC**: 5 default roles (Super Admin, Department Admin, Faculty, Student, Parent).

---

## 📂 Repository Layout

```text
├── firebase/
│   ├── firestore.rules       # Granular role access permissions
│   ├── storage.rules         # Upload boundaries for resumes & certificates
│   ├── schema.md             # Document specifications of Firestore tables
│   └── seed-data.js          # High-fidelity mock seed data arrays
├── web/                      # Next.js 15 Web Application
│   ├── src/app/              # App Router view layers (Landing, dashboards, auth)
│   ├── src/lib/              # Local storage wrapper client & mock AI engines
│   └── src/styles/           # Design system tokens and globals.css
├── mobile/                   # Flutter Mobile Client
│   ├── lib/core/             # Routing and Material 3 theme setups
│   ├── lib/features/         # Clean architecture features (Auth, Dashboard, Scanner)
│   └── pubspec.yaml          # Project modules dependencies list
└── DEPLOYMENT.md             # Production hosting guidelines
```

---

## 🚀 Rapid Local Launch

### Running the Web Hub
1. Navigate to `/web` folder.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development workspace:
   ```bash
   npm run dev
   ```
4. Access `http://localhost:3000`. Select any quick autofill preset on the login screen to inspect individual roles.

### Launching the Mobile App
1. Navigate to `/mobile` folder.
2. Verify Flutter SDK settings:
   ```bash
   flutter doctor
   ```
3. Run development build:
   ```bash
   flutter run
   ```
