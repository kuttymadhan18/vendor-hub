# DECHTA Premium Seller Hub

Full-stack vendor dashboard for construction hardware marketplace.

**Stack:** React 18 + Vite (frontend) | Node.js + Express + PostgreSQL (backend)

---

## ⚡ Quick Start

### 1. Database Setup (pgAdmin)
- Create a new database called `dechta_db`
- Open Query Tool and run the entire contents of `backend/src/db/schema.sql`

### 2. Backend
```bash
cd backend
npm install
# Edit .env → set DB_PASSWORD to your PostgreSQL password
npm run dev
# Runs on http://localhost:5000
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

---

## 🔑 Login (Development)
1. Enter any 10-digit mobile number
2. Click **Send OTP**
3. OTP is always **1234** (printed in backend terminal)
4. New user? Click **Register Shop** first

---

## 📁 Project Structure
```
dechta-seller-hub/
├── backend/
│   ├── src/
│   │   ├── controllers/   ← Business logic
│   │   ├── routes/        ← API endpoints
│   │   ├── middleware/    ← Auth + error handling
│   │   └── db/            ← Pool + schema.sql
│   ├── .env               ← ⚠️ Set your DB_PASSWORD here
│   └── package.json
└── frontend/
    ├── src/
    │   ├── pages/         ← All 9 pages
    │   ├── components/    ← UI, layout, modals, charts
    │   ├── api/           ← Axios API client
    │   ├── data/          ← Hardware DB + units
    │   └── utils/         ← Helpers + vehicle calculator
    └── package.json
```

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/send-otp | Send OTP to phone |
| POST | /api/auth/login | Login with OTP |
| POST | /api/auth/register | Register new vendor |
| GET  | /api/vendors/me | Get vendor profile |
| PUT  | /api/vendors/me | Update profile |
| GET  | /api/products | List all products |
| POST | /api/products | Add product |
| PUT  | /api/products/:id | Update product |
| PATCH| /api/products/:id/toggle | Toggle active |
| PATCH| /api/products/:id/boost | Boost product |
| GET  | /api/orders | List orders |
| POST | /api/orders | Create order |
| PATCH| /api/orders/:id/status | Update status |
| GET  | /api/billing/invoices | List invoices |
| POST | /api/billing/invoices | Generate invoice |
| GET  | /api/billing/settlements | Settlement history |
| POST | /api/billing/settlements | Record settlement |
| POST | /api/billing/tickets | Raise support ticket |

---

## 🎨 Design
- Dark mode default with cyan accent `#0ceded`
- Mobile-first responsive layout
- Splash screen with tool-clash animation
- Vehicle type prediction for logistics
