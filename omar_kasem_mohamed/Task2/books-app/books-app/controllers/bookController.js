const Book = require('../models/Book');

exports.getAllBooks = async (req, res) => {
  try {
    const books = await Book.find();
    res.render('index', { books });
  } catch (err) {
    res.status(500).send('Error fetching books');
  }
};

exports.showAddForm = (req, res) => {
  res.render('add');
};

exports.addBook = async (req, res) => {
  try {
    const { title, author, year, price } = req.body;
    await Book.create({
      title,
      author,
      year: year ? Number(year) : undefined,
      price: price ? Number(price) : undefined
    });
    res.redirect('/');
  } catch (err) {
    res.status(400).send('Error adding book');
  }
};

exports.showEditForm = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).send('Book not found');
    }
    res.render('edit', { book });
  } catch (err) {
    res.status(400).send('Invalid book ID');
  }
};

exports.updateBook = async (req, res) => {
  try {
    const { title, author, year, price } = req.body;
    await Book.findByIdAndUpdate(
      req.params.id,
      {
        title,
        author,
        year: year ? Number(year) : undefined,
        price: price ? Number(price) : undefined
      },
      { runValidators: true }
    );
    res.redirect('/');
  } catch (err) {
    res.status(400).send('Error updating book');
  }
};

exports.deleteBook = async (req, res) => {
  try {
    await Book.findByIdAndDelete(req.params.id);
    res.redirect('/');
  } catch (err) {
    res.status(400).send('Error deleting book');
  }
};