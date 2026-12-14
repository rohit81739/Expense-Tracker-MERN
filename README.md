# PocketWise — MERN Expense Tracker

A full-stack personal expense tracker built with React, Node.js, Express and MongoDB.

## Features
- Register and sign in
- Password hashing with bcryptjs
- Server-side sessions stored in MongoDB (no JWT)
- Private user-specific transactions
- Add, view, edit and delete income/expense transactions
- Automatic balance, income and expense totals
- Expense category pie chart
- Search and filter transactions
- Input validation and centralized error responses

## Requirements
- Node.js 18+
- MongoDB running locally, or a MongoDB Atlas connection string

## 1. Backend setup
Open a terminal:

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and update values if needed:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/expense_tracker
SESSION_SECRET=use_a_long_random_secret_here
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Start the backend:

```bash
npm run dev
```

The API runs at `http://localhost:5000`.

## 2. Frontend setup
Open a second terminal:

```bash
cd frontend
npm install
```

Copy `.env.example` to `.env` (the default API URL works locally):

```env
VITE_API_URL=http://localhost:5000/api
```

Start React:

```bash
npm run dev
```

Open `http://localhost:5173`.

## How it works
1. Register a user. The backend validates the fields, hashes the password with bcrypt and saves the user in MongoDB.
2. Express creates a server-side session. The session record is stored in MongoDB; the browser receives an HTTP-only session cookie.
3. After sign-in, React calls the transaction APIs with credentials.
4. The backend uses the session user ID to read or change only that user's transactions.
5. React refreshes the transaction list and calculates totals for the dashboard.

## API routes

### Authentication
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/auth/logout`

### Transactions (login required)
- `GET /api/transactions`
- `POST /api/transactions`
- `PUT /api/transactions/:id`
- `DELETE /api/transactions/:id`

## Notes for interview
- React `useState` stores the current UI data; MongoDB persists data in the database.
- bcrypt hashes passwords; `bcrypt.compare()` checks a login password against the stored hash.
- This version uses session-based authentication, not JWT.
- Local development uses HTTP on localhost. For a real production deployment, use HTTPS, secure cookie settings, strong secrets, rate limiting, and appropriate deployment configuration.
- Do not deploy with the example session secret. Set a long random `SESSION_SECRET` and configure production CORS/cookies for your deployed frontend and backend origins.
