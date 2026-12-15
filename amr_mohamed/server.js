require('dotenv').config();
const express = require('express');
const path = require('path');
const { connectDB } = require('./config/db');
const { seedIfEmpty } = require('./seed');
const studentsRouter = require('./routes/students');

const PORT = process.env.PORT || 3000;

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/students', studentsRouter);

async function start() {
  await connectDB();
  console.log('Connected to MongoDB');

  await seedIfEmpty();

  app.listen(PORT, function () {
    console.log('Server running on http://localhost:' + PORT);
  });
}

start().catch(function (err) {
  console.error('MongoDB connection failed:', err.message);
  process.exit(1);
});
