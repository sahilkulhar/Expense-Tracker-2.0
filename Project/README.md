# Expense Tracker 2.0

Expense Tracker 2.0 is a lightweight expense and loan tracking app with a minimal React frontend, Node + Express backend, and MySQL database. The project is designed to be easily integrated with Power BI for analytics and reporting.

Key features
- Record expenses (date, amount, category, payment mode, notes)
- Record loans (loan given or taken), with support for interest/no-interest and simple/compound interest
- Record loan repayments / receipts
- Lookup tables for categories and payment modes (extendable, acts like enums)
- Suggestion endpoints for free-text fields (e.g., counterparty names) so the frontend shows dropdown suggestions from previous entries
- Dockerized: run the whole stack (MySQL + backend + frontend) with docker-compose up --build
- Power BI integration: either direct MySQL connector (recommended) or REST endpoints via the backend

Getting started (single-command launch)
1. Clone or download the repository and cd to its root.
2. Build and start everything with Docker Compose:
   docker-compose up --build
3. Services:
   - MySQL: host localhost:3306 (root / 1234)
   - Backend: http://localhost:4000
   - Frontend: http://localhost:3000

Database
- The initial schema is in schema.sql and is executed by the MySQL container at startup.
- Lookup tables: `categories`, `payment_modes`. Add rows to these tables to extend allowed values without changing schema.
- Money fields use DECIMAL(14,2). Dates are DATE.

Endpoints (high level)
- Auth: /api/auth (register, login, forgot username/password flows)
- Expenses: /api/expenses (CRUD) — expenses reference categories and payment_modes by id
- Loans: /api/loans (create loans, list loans, add payments)
- Lookups: /api/lookups/categories and /api/lookups/payment-modes (GET/POST) and /api/lookups/suggestions (GET) — to fetch suggestion lists for free-text fields.

Power BI integration
- Option A (recommended): Power BI Desktop → Get Data → MySQL database → server: localhost, db: expense_tracker_2. Use tables directly (expenses, loans, loan_payments).
- Option B: Power BI Desktop → Get Data → Web → use backend endpoints (e.g. /api/expenses/user/1). Useful if DB is not exposed but note REST may require pagination/transform steps.

Advantages & Skills you’ll practice
- Full-stack: React + Node.js + MySQL
- Database design: normalization, lookup tables vs. enum, referential integrity
- Docker & Docker Compose: run multi-container stacks reliably
- Integrating analytics tools (Power BI) with application data
- Backend API design & secure handling of auth/secret data (note: current reset-token flow is minimal — replace with secure tokens for production)
- Working with money types (DECIMAL) and date types in SQL.

Notes & next steps
- The current auth flow is minimal (no JWT). If you want session-based or JWT authentication, I can add it.
- The reset-token flow is a demo: replace with a proper token store or signed token with expiry in production.
- If you want Power BI embedding in the React app (serving reports inside the UI), we can add server-side token generation and embed logic (requires Power BI tenant & Pro/Premium features).
- I can push these files to your GitHub repo (provide owner/repo and optional branch). After pushing I can also add CI, unit tests, or production configuration.
