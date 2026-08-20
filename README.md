# EVx — Explainable EV Battery Health, Safety & Second-Life Digital Passport

> **SoA Ideathon S13** — Estimate State of Health (SoH), detect safety risk, explain degradation with SHAP, and mint a tamper-proof Second-Life Digital Passport (SHA-256 + QR) for reuse / repurpose / recycle. Built chemistry-aware for NMC / LFP / LTO across cylindrical / pouch / prismatic formats.

[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?style=flat-square)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/Frontend-React%2018-61DAFB?style=flat-square)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Bundler-Vite%205-646CFF?style=flat-square)](https://vitejs.dev/)
[![Tailwind](https://img.shields.io/badge/Style-Tailwind%203-06B6D4?style=flat-square)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)

---

## Working Demo

Preview of the live application — landing, fleet dashboard, battery detail, and upload flow.

### Home — Landing + Feature Grid
![Home — Landing Hero](assets/home.png)

### Dashboard — Fleet Overview (SoH / Risk / Chemistry)
![Dashboard — All Batteries](assets/dashboard.png)

### Fleet Detail — SoH Gauge, Risk Meter, SHAP & Recommendations
![Battery Detail — Fleet View](assets/fleet.png)

### Upload — CSV / Manual Telemetry Ingestion
![Upload — Add Battery Readings](assets/upload.png)

> All images are stored in [`assets/`](assets/) and referenced with relative paths — they render on GitHub, GitLab and any markdown preview.

---

## Features

| # | Deliverable | Implementation |
|---|---|---|
| 1 | **State of Health (SoH) Estimation** | XGBoost Regressor (chemistry-specific) on 8 features: `cycle_count, avg_temp_c, max_temp_c, avg_charge_rate_c, avg_dod_pct, fast_charge_freq, internal_resistance_mohm, resting_voltage_v` — output `SoH %` + confidence interval |
| 2 | **Safety Risk Detection** | GradientBoosting Classifier + rule overrides (`max_temp >60°C → HIGH`, `resting_voltage <2.5V → HIGH`, `SoH <40% → HIGH`) → `LOW / MEDIUM / HIGH` + `risk_score 0–1` + `risk_factors[]` |
| 3 | **Explainability** | SHAP `TreeExplainer` (XGBoost-native) → top-5 factors sorted by \|SHAP\| → human-readable templates (e.g. *"High-frequency fast charging contributed 32% to capacity loss"*) |
| 4 | **Charging Recommendations** | Rule-based engine linked to SHAP factors, prioritized `HIGH / MEDIUM / LOW`, categories `charging / thermal / usage / maintenance` |
| 5 | **Second-Life Digital Passport** | Per-battery passport with `verification_type: AI_ESTIMATED | LAB_CERTIFIED`, `second_life_use: EV_REUSE (>80%) / ENERGY_STORAGE (60–80%) / RECYCLE (<60%)`, `SHA-256 hash + base64 QR (PNG)` |
| 6 | **Estimation vs Certified** | Clear amber `AI-Est. ⚠️` vs green `Lab-Certified ✓` badges; `PUT /api/passport/{id}/certify` upgrades hash + type |
| 7 | **Multi-Format Support** | Config-driven `CHEMISTRY_CONFIG` for NMC / LFP / LTO (voltage ranges, temp thresholds, SoH-good thresholds) |

---

## Architecture

```
Client (Browser)
    │
    ▼
Frontend (Vite + React + Tailwind CSS) :3013
    │  proxy /api → :8013
    ▼
Backend API (FastAPI) :8013
    │
    ├── ML Engine            ─ SoH / Risk / SHAP / Recommendations
    ├── Passport Service     ─ SHA-256 + QR + Verification
    └── Data Layer           ─ SQLite (demo) / In-memory
```

**Data Flow:**

1. Upload readings → `POST /api/batteries/{id}/readings`
2. Predict → `POST /api/batteries/{id}/predict` → SoH + Risk + SHAP + Recs
3. Detail page → `GET /api/batteries/{id}/explanation` + `/recommendations`
4. Passport → `POST /api/batteries/{id}/passport` → SHA-256 + QR (base64 PNG)
5. Recycler scans QR → `GET /api/passport/verify/{id}` → badge + hash check

Full spec → [`design.md`](design.md) · Plan → [`plan.md`](plan.md) · Colors → [`COLOR_PLAN.md`](COLOR_PLAN.md)

---

## Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Backend | FastAPI (Python 3.11+), Uvicorn | Async, auto OpenAPI docs, Pydantic |
| ML / XAI | scikit-learn 1.5, XGBoost 2.0, SHAP 0.45 | Industry standard, no heavy DL deps |
| Hash / QR | `cryptography`, `qrcode[pil]`, `Pillow` | Pure-Python, offline |
| DB | SQLite + SQLAlchemy 2.0 | Zero-config demo, file `data/app.db` |
| Frontend | React 18 + Vite 5 + Tailwind 3 | Fast DX, clean design |
| Charts | Recharts | SHAP bar / gauge |
| State | TanStack Query (React Query) | Server-state caching |

---

## Project Structure

```
SOAIDEATHON-S13/
├── assets/                  # Demo screenshots (used in README)
│   ├── home.png
│   ├── dashboard.png
│   ├── fleet.png
│   └── upload.png
├── backend/
│   ├── main.py              # FastAPI entry (port 8013)
│   ├── config.py            # CHEMISTRY_CONFIG, SECOND_LIFE_THRESHOLDS
│   ├── database.py          # SQLite engine + init_db()
│   ├── requirements.txt
│   ├── seed_batteries.py    # Seeds 10 diverse batteries (2W/3W/4W/Bus/ESS)
│   ├── models/
│   │   ├── tables.py        # SQLAlchemy tables
│   │   └── schemas.py       # Pydantic schemas
│   ├── ml/
│   │   ├── soh_model.py
│   │   ├── risk_model.py
│   │   ├── explainer.py     # SHAP TreeExplainer
│   │   ├── recommender.py
│   │   └── training.py
│   ├── routes/
│   │   ├── battery.py       # /api/batteries/* (if split) / passport.py
│   │   ├── passport.py      # /api/* passport + predict + verify
│   │   └── health.py
│   └── utils/
│       └── passport_hash.py # SHA-256 helper
├── frontend/
│   ├── package.json         # vite --port 3013
│   ├── vite.config.js       # proxy /api → 127.0.0.1:8013
│   ├── tailwind.config.js
│   ├── index.html
│   └── src/
│       ├── App.jsx          # Router: / / /dashboard / /battery/:id / /passport/:id / /verify/:id / /upload
│       ├── main.jsx
│       ├── index.css
│       ├── components/      # AppShell, SoHGauge, RiskMeter, ShapChart, Badge, PassportCard, RecList, DataTable, RoleSwitcher
│       ├── pages/           # LandingPage, DashboardPage, BatteryDetailPage, PassportPage, VerifyPage, UploadPage
│       ├── context/RoleContext.jsx
│       ├── hooks/useApi.js
│       └── lib/api.js
├── data/
│   └── app.db               # SQLite (auto-created)
├── .gitignore
├── design.md
├── plan.md
├── COLOR_PLAN.md
└── README.md                # ← this file
```

---

## Prerequisites

- **Python** 3.11+ (`python --version`)
- **Node.js** 18+ & **npm** (`node -v`, `npm -v`)
- **Git**

Ports required: **8013** (backend) + **3013** (frontend) — see [Port Configuration](#port-configuration).

---

## Quick Start

### 1) Clone

```bash
git clone <your-repo-url>
cd SOAIDEATHON-S13
```

### 2) Backend — FastAPI (port 8013)

**Windows (PowerShell):**

```powershell
# from project root SOAIDEATHON-S13
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install --upgrade pip
pip install -r backend\requirements.txt

# seed demo data (10 batteries across chemistries + readings)
python backend\seed_batteries.py

# start API (auto-creates data/app.db via init_db)
uvicorn main:app --host 0.0.0.0 --port 8013 --reload --app-dir backend
```

**macOS / Linux:**

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -r backend/requirements.txt
python backend/seed_batteries.py
uvicorn main:app --host 0.0.0.0 --port 8013 --reload --app-dir backend
```

Verify:

- Root: http://localhost:8013/ — HTML landing
- Swagger: http://localhost:8013/docs
- Health: http://localhost:8013/health → `{"status":"ok"}`

### 3) Frontend — Vite + React (port 3013)

Open a **second terminal**:

**Windows / macOS / Linux:**

```bash
cd frontend
npm install
npm run dev
# → Local: http://localhost:3013/
# Vite proxies /api → http://127.0.0.1:8013 (see vite.config.js:10)
```

- Landing: http://localhost:3013/
- Dashboard: http://localhost:3013/dashboard
- Upload: http://localhost:3013/upload
- Verify: http://localhost:3013/verify/<passport_id>

> Keep **both** terminals running — frontend needs backend on 8013 for `/api/*`.

---

## Run Instructions — Verified End-to-End

1. **Seed → Predict → Explain → Recommend → Passport → Verify:**

```bash
# create battery (example)
curl -X POST http://localhost:8013/api/batteries -H "Content-Type: application/json" -d "{\"battery_id\":\"DEMO-001\",\"chemistry\":\"NMC\",\"form_factor\":\"prismatic\",\"rated_capacity_ah\":75,\"manufacturer\":\"Tata\",\"manufacture_date\":\"2023-02-20\"}"

# add reading
curl -X POST http://localhost:8013/api/batteries/DEMO-001/readings -H "Content-Type: application/json" -d "{\"cycle_count\":450,\"avg_temp_c\":34,\"max_temp_c\":45,\"avg_charge_rate_c\":0.7,\"avg_dod_pct\":68,\"fast_charge_freq\":95,\"internal_resistance_mohm\":4.9,\"resting_voltage_v\":3.72}"

# predict SoH + risk
curl -X POST http://localhost:8013/api/batteries/DEMO-001/predict -H "Content-Type: application/json" -d "{}"

# explanation & recommendations
curl http://localhost:8013/api/batteries/DEMO-001/explanation
curl http://localhost:8013/api/batteries/DEMO-001/recommendations

# passport + QR
curl -X POST http://localhost:8013/api/batteries/DEMO-001/passport -H "Content-Type: application/json" -d "{}"

# verify (public)
curl http://localhost:8013/api/passport/verify/<passport_id>
```

2. **Frontend flow:** Open http://localhost:3013/upload → upload CSV or use form → open `Dashboard` → click battery → see `SoH Gauge`, `RiskMeter`, `ShapChart`, `RecList` → `Generate Passport` → scan/show QR → `Verify`.

3. **Certify (Lab-Certified):**

```bash
curl -X PUT http://localhost:8013/api/passport/<passport_id>/certify -H "Content-Type: application/json" -d "{}"
```

---

## REST API

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/batteries` | Register battery |
| `GET` | `/api/batteries` | List all batteries |
| `GET` | `/api/batteries/{id}` | Get battery |
| `POST` | `/api/batteries/{id}/readings` | Submit telemetry |
| `POST` | `/api/batteries/{id}/predict` | Run SoH + Risk |
| `GET` | `/api/batteries/{id}/explanation` | SHAP explanation |
| `GET` | `/api/batteries/{id}/recommendations` | Charging recommendations |
| `POST` | `/api/batteries/{id}/passport` | Generate passport (hash + QR) |
| `GET` | `/api/passport/{passport_id}` | Fetch passport |
| `GET` | `/api/passport/{passport_id}/qr` | QR image |
| `PUT` | `/api/passport/{passport_id}/certify` | Upgrade to LAB_CERTIFIED |
| `GET` | `/api/passport/verify/{passport_id}` | Public verification |
| `GET` | `/api/health` | Health check |

Swagger UI: http://localhost:8013/docs · OpenAPI JSON: http://localhost:8013/openapi.json

---

## Chemistry Config & Second-Life Logic

`backend/config.py:16`:

```python
CHEMISTRY_CONFIG = {
  "NMC": {"voltage_range": (3.0, 4.2), "temp_warn_c": 45, "temp_crit_c": 60, "soh_good": 80},
  "LFP": {"voltage_range": (2.5, 3.65), "temp_warn_c": 50, "temp_crit_c": 65, "soh_good": 85},
  "LTO": {"voltage_range": (1.5, 2.8), "temp_warn_c": 55, "temp_crit_c": 70, "soh_good": 90},
}
SECOND_LIFE_THRESHOLDS = {"EV_REUSE": 80, "ENERGY_STORAGE": 60, "RECYCLE": 0}
```

Pasport hash (`backend/utils/passport_hash.py` style):

```
payload = json.dumps(passport_data, sort_keys=True, default=str)
hash = SHA-256(passport_id + payload)
qr = qrcode(base64PNG) of /api/passport/verify/{id}
```

---

## Environment Variables (optional)

| Var | Default | Description |
|-----|---------|-------------|
| `DATABASE_URL` | `sqlite:///data/app.db` | SQLAlchemy URL |
| `MODEL_DIR` | `data/models` | Saved XGBoost models |
| `PASSPORT_SECRET` | `soaideathon-secret-2025` | Hash salt (demo) |
| `VITE_API_URL` | `/api` | Frontend API base (proxied by Vite) |

Create `backend\.env` or `.env` if needed — `.env` is gitignored (see `.gitignore:99`).

---

## Port Configuration

| Service | Port | URL |
|---------|------|-----|
| Backend | 8013 | http://localhost:8013 |
| Frontend | 3013 | http://localhost:3013 |
| API Docs | 8013 | http://localhost:8013/docs |

Override: `uvicorn main:app --port <port>` / `vite --port <port>` and update `frontend/vite.config.js:7-12`.

---

## Troubleshooting

- **Port in use:** `netstat -ano | findstr 8013` (Win) / `lsof -i :8013` (Mac/Linux) → kill process or pass `--port 8014`.
- **SQLite locked:** stop all `uvicorn --reload` workers, delete `data/app.db` + re-run `python backend/seed_batteries.py`.
- **CORS:** `backend/main.py:24` allows `allow_origins=["*"]` for demo — restrict in prod.
- **SHAP not loading:** ensure `pip install shap==0.45.0` matches `requirements.txt`; restart backend.
- **`/api` 404 from frontend:** confirm backend is on 8013 — Vite proxy expects `127.0.0.1:8013` (`vite.config.js:10`).

---

## Scripts Reference

```bash
# backend
pip install -r backend/requirements.txt
python backend/seed_batteries.py          # seed 10 batteries + train NMC/LFP/LTO models
uvicorn main:app --app-dir backend --port 8013 --reload

# frontend
cd frontend
npm install
npm run dev                               # vite --port 3013
npm run build                             # production build → frontend/dist
npm run preview                           # preview build
```

---

## License — MIT

**MIT License**

Copyright (c) 2026 SOAIDEATHON-S13 contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

---

## Acknowledgements

- Design inspired by `design.md:7` Aurora Teal palette (`#0F766E`) + Ink `#0B1220`.
- Batteries & degradation curves based on NASA / CALCE / Oxford open datasets (synthetic seed for demo).
- Aligns with India's Battery Waste Management Rules 2022 (circular economy / second-life).

> Need help? Open Swagger at `/docs`, read `design.md:6` for API contract, or check `assets/` for expected UI state.
