# Kottravai — Rural Manufacturing ERP

Kottravai is a responsive ERP workspace for rural manufacturing teams. The React dashboard, Express API, MongoDB records, role-based access and Python insights module are designed to run together.

## Requirements

- Node.js 20+
- MongoDB 6+ (local or hosted)
- Python 3.9+

## Run locally

1. Install JavaScript dependencies: `npm install`
2. Copy `.env.example` to `.env` and set `JWT_SECRET` to a private random value of at least 32 characters. Set `MONGODB_URI` if MongoDB is not running locally.
3. Start the frontend and API: `npm run dev`
4. Open `http://localhost:5173`, choose **Get started**, and create the first Admin account.
5. To load optional sample records, run `npm run seed` after registering an Admin account.

The development server uses Vite on port 5173 and Express on port 5000. `VITE_API_URL` may be set to change the API base URL. Set `PYTHON_PATH` if the Python executable is not on PATH. The app builds to `dist`; `npm start` serves that build and the API from the same Express process.

## Workspace and access

- Each self-registered account starts a private workspace and becomes its Admin.
- Admins can add Managers and Artisans in **Settings → Team & access**.
- Admins and Managers can create, edit and delete module records. Artisans have read-only access to production, orders, quality, attendance and workspace settings.
- Record access is scoped to the signed-in workspace. Passwords are hashed with bcrypt; API sessions use signed JWTs.

## Modules

Orders, customers, raw materials, inventory, suppliers, production planning, workflow, quality, artisans, attendance, payments/payroll, AI insights and workspace settings.

## AI insights

The `/api/ai/insights` endpoint sends workspace order, material, production and inspection records to `ai/predict.py`. The small, transparent forecasting module estimates demand from historical order quantities and surfaces low-stock, production-stage and quality follow-up signals. It does not send workspace data to an external AI service.
