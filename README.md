# Zero-Wait OPD Kiosk

A MERN stack healthcare triage kiosk for fast, interactive outpatient department routing.

## Project Structure

```
opd-kiosk/
├── backend/          # Express + MongoDB + Gemini AI
│   ├── routes/       # /api/scan, /api/chat, /api/save
│   ├── models/       # Patient Mongoose schema
│   └── middleware/   # Multer image upload (mock vision)
└── frontend/         # React + Vite + TailwindCSS
    └── src/
        ├── components/   # IdScan, TriageChat, Summary stages
        └── api/          # Axios client
```

## Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- [Google Gemini API key](https://aistudio.google.com/apikey)

## Setup

### Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env — set GEMINI_API_KEY and MONGODB_URI
npm start
```

Server runs at **http://localhost:5000**

### Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at **http://localhost:5173** (proxies `/api` to the backend)

## API Routes

| Method | Route        | Description                                      |
|--------|--------------|--------------------------------------------------|
| POST   | `/api/scan`  | Upload ID image → Gemini Vision extracts patient |
| POST   | `/api/chat`  | Send chat history → Gemini triage agent          |
| POST   | `/api/save`  | Persist completed triage ticket to MongoDB       |

## Kiosk Flow

1. **ID Scan** — Upload government ID for patient lookup.
2. **Triage Chat** — Multilingual Gemini triage (English, Hindi, Bengali, Telugu, Marathi) with voice input.
3. **Routing Ticket** — Printable PDF-style ticket with department, urgency, and AI triage notes for doctors.

## Environment Variables

| Variable       | Description                    |
|----------------|--------------------------------|
| `GEMINI_API_KEY` | Google Generative AI API key |
| `MONGODB_URI`    | MongoDB connection string    |
| `FRONTEND_URL`   | CORS origin (default: 5173)  |
