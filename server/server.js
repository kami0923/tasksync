require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();

// Only these websites may call the API. Separate several addresses with commas.
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((url) => url.trim());
app.use(cors({ origin: allowedOrigins }));
app.use(express.json());
app.use('/api/auth', require('./routes/auth'));
app.use('/api/workspaces', require('./routes/workspaces'));
app.use('/api/tasks', require('./routes/tasks'));

app.get('/', (req, res) => res.send('TaskSync API running'));

app.get('/api/health', (req, res) => res.json({ success: true, message: 'OK' }));

app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));

app.use((err, req, res, next) => {
  console.error(err);
  let status = err.status || 500;
  if (err.name === 'ValidationError' || err.name === 'CastError') status = 400;
  if (err.code === 11000) status = 409;
  const message = status === 500 ? 'Something went wrong'
    : status === 409 ? 'Record already exists' : 'Invalid request';
  res.status(status).json({ success: false, message });
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(process.env.PORT || 5000, () => console.log('Server started'));
  })
  .catch(err => console.error(err.message));
