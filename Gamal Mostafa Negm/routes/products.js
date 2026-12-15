const express = require('express');
const { getDB } = require('../config/db');

const router = express.Router();

// GET /products -> show all products
router.get('/', async (req, res) => {
  try {
    const products = await getDB().collection('products').find().toArray();
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
