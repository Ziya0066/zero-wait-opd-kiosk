require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const scanRoutes = require('./routes/scan');
const chatRoutes = require('./routes/chat');
const saveRoutes = require('./routes/save');

const app = express();
const PORT = 5000;

app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());

app.use('/api', scanRoutes);
app.use('/api', chatRoutes);
app.use('/api', saveRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://localhost:27017/opd-kiosk';

mongoose
  .connect(MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.warn('MongoDB connection failed:', err.message));

app.listen(PORT, () => {
  console.log(`OPD Kiosk API running on http://localhost:${PORT}`);
});
