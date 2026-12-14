const express = require('express');
const mongoose = require('mongoose');
const methodOverride = require('method-override');
const bookRoutes = require('./routes/bookRoutes');

const app = express();
const PORT = 3000;

mongoose
  .connect('mongodb://127.0.0.1:27017/booksDB')
  .then(() => console.log('Connected to MongoDB: booksDB'))
  .catch((err) => console.error('MongoDB connection error:', err));

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use(methodOverride('_method'));

app.use('/', bookRoutes);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});