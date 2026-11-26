# Voice Kirana — बोलो और मंगाओ

A production-quality MVP of **Voice Kirana**, a voice-based smart grocery ordering platform connecting everyday customers (including users uncomfortable typing) with nearby neighbourhood Kirana stores.

## Key Capabilities
- **Customer App (Mobile-First PWA)**:
  - Multilingual voice input (Hindi, English, Hinglish) via Web Speech API + in-memory STT adapter
  - Strict JSON AI parsing with unit normalization (`kilo/kg`, `gram/gm`, `litre/ltr`, `darjan/dozen`, `packet`, `piece`), Hinglish-to-English product mapping, brand extraction, and confidence alerts
  - Editable shopping list (edit name/qty/unit, add by voice or text, reorder, delete, offline draft persistence)
  - Budget-based ration planner (`"Rs 1500 mein mahine ka rashan"`)
  - Nearby Kirana discovery with geolocation consent + multi-store real-time quote comparison (available, partial, unavailable, and clickable out-of-stock alternatives)
  - Shopkeeper-confirmed final bill, Delivery vs Pickup choice, Razorpay UPI Sandbox / COD / Pay at Pickup, live WebSocket order tracking, 1-tap Repeat Order, and downloadable PDF tax invoice
  - Full English / हिंदी UI language switcher
- **Shopkeeper Dashboard**:
  - Real-time incoming order alerts (WebSocket + audio chime)
  - Review & edit quantities/rates, mark unavailable, suggest alternatives, add notes, confirm final bill
  - Inventory CRUD + bulk `.csv` / `.xlsx` upload
  - Demand insights (top-selling items, missed out-of-stock demand alerts, daily & weekly revenue)
- **Admin Panel**:
  - Approve, reject, or suspend Kirana stores and monitor platform-wide orders & GMV

## Quick Start (Zero External Dependencies Required)

### 1. Install Dependencies
```bash
npm install
npm --prefix server install
npm --prefix client install
```

### 2. Migrate & Seed Demo Data
Seeds 3 approved Kirana stores (~52 SKUs each), 1 pending store for Admin approval, sample users, and a historical order:
```bash
npm run seed
```

### 3. Run Backend & Frontend Together
```bash
npm run dev
```
- **Frontend PWA**: http://localhost:5173
- **Backend API + WebSocket**: http://localhost:4000

### 4. Run Automated Tests & Production Build
```bash
npm test
npm run build
```

## Production Configuration (`.env`)
Copy `.env.example` to `.env` to plug in production providers:
- `DATABASE_URL` — PostgreSQL + PostGIS (run `database/migrations/001_postgres_postgis_schema.sql`)
- `REDIS_URL` — Redis for distributed rate limiting & pub/sub
- `STT_PROVIDER` — `sarvam`, `openai`, `google`, or `mock`
- `LLM_PROVIDER` — `openai`, `gemini`, or `local`
- `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET` — Razorpay UPI sandbox/live credentials

## Documentation
- [System Architecture](docs/ARCHITECTURE.md)
- [Backend API Reference](docs/API.md)
- [AI Prompt Templates](docs/PROMPTS.md)
- [5-Minute Demo Script](DEMO_SCRIPT.md)
