// backend/server.js (modified: added CORS and new lookups router)
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');

dotenv.config();
const app = express();
app.use(express.json());

// CORS (allow frontend container / host)
app.use(cors());

// Routes
const authRouter = require('./routes/auth');
const expensesRouter = require('./routes/expenses');
const loansRouter = require('./routes/loans');
const lookupsRouter = require('./routes/lookups');

app.use('/api/auth', authRouter);
app.use('/api/expenses', expensesRouter);
app.use('/api/loans', loansRouter);
app.use('/api/lookups', lookupsRouter);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Backend running on ${PORT}`));