const express = require('express');
const profileRoutes = require('./routes/profile.routes');

const app = express();

app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api', profileRoutes);

module.exports = app;