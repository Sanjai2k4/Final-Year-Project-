require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dns = require('node:dns/promises');

dns.setServers(['8.8.8.8', '8.8.4.4']);
const app = express();

const authRoutes = require('./routes/Auth');
const Ai = require('./routes/Ai');
const Jobs = require('./routes/Jobs');

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-extension-key'],
}));

app.use((req, res, next) => {
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  next();
});

app.use(express.json({ limit: '2mb' }));

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Database connected'))
  .catch((err) => console.log('❌ Connection error:', err));

app.use('/api/user', authRoutes);
app.use('/api/jobs', Jobs);
app.use('/api/ai', Ai);
app.get('/health', (req, res) => res.json({ status: 'ok', version: '2.0' }));

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`🚀 SmartCareer running on port ${port}`));
