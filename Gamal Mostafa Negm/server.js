require('dotenv').config();
const path = require('path');
const express = require('express');
const { ObjectId } = require('mongodb');
const { connectDB, getDB } = require('./config/db');
const productsRouter = require('./routes/products');

const app = express();
app.use(express.json());

// Task 2: the page. Opening http://localhost:3000 sends this HTML file.
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// ---------------------------------------------------------------------------
// Task 3 (Create) and Task 4 (Update & Delete)
// These routes are written here, BEFORE the /products router, so they answer
// first and routes/products.js stays exactly as it was in Task 1.
// ---------------------------------------------------------------------------

// The products collection, from the same connection config/db.js opened.
function productsCollection() {
  return getDB().collection('products');
}

// A wrong id in the URL must answer 400, not crash the server.
function toObjectId(id) {
  if (!ObjectId.isValid(id)) return null;
  return new ObjectId(id);
}

// Read name / price / quantity from the body and check them.
// partial = true means PATCH: only the fields that were sent are checked.
function readProduct(body, partial) {
  const data = {};
  const errors = [];

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return {
      data,
      errors: ['The body must be JSON like { "name": "Tablet", "price": 5000, "quantity": 7 }']
    };
  }

  if (!partial || body.name !== undefined) {
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (!name) errors.push('name is required and must be text');
    else data.name = name;
  }

  if (!partial || body.price !== undefined) {
    const price = Number(body.price);
    if (body.price === '' || body.price === null || !Number.isFinite(price) || price < 0) {
      errors.push('price is required and must be a number, 0 or more');
    } else {
      data.price = price;
    }
  }

  if (!partial || body.quantity !== undefined) {
    const quantity = Number(body.quantity);
    if (body.quantity === '' || body.quantity === null || !Number.isInteger(quantity) || quantity < 0) {
      errors.push('quantity is required and must be a whole number, 0 or more');
    } else {
      data.quantity = quantity;
    }
  }

  return { data, errors };
}

// CREATE - POST /products
app.post('/products', async (req, res) => {
  const { data, errors } = readProduct(req.body, false);
  if (errors.length) {
    return res.status(400).json({ error: errors.join('. ') });
  }

  try {
    const result = await productsCollection().insertOne(data);
    const created = await productsCollection().findOne({ _id: result.insertedId });
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: 'Could not save the product: ' + err.message });
  }
});

// UPDATE - PATCH /products/:id
app.patch('/products/:id', async (req, res) => {
  const _id = toObjectId(req.params.id);
  if (!_id) {
    return res.status(400).json({
      error: 'Wrong id: "' + req.params.id + '" is not a valid MongoDB id'
    });
  }

  const { data, errors } = readProduct(req.body, true);
  if (errors.length) {
    return res.status(400).json({ error: errors.join('. ') });
  }
  if (Object.keys(data).length === 0) {
    return res.status(400).json({ error: 'Nothing to update. Send name, price or quantity.' });
  }

  try {
    const result = await productsCollection().updateOne({ _id }, { $set: data });
    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'No product with this id' });
    }
    const updated = await productsCollection().findOne({ _id });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Could not update the product: ' + err.message });
  }
});

// DELETE - DELETE /products/:id
app.delete('/products/:id', async (req, res) => {
  const _id = toObjectId(req.params.id);
  if (!_id) {
    return res.status(400).json({
      error: 'Wrong id: "' + req.params.id + '" is not a valid MongoDB id'
    });
  }

  try {
    const result = await productsCollection().deleteOne({ _id });
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'No product with this id' });
    }
    res.json({ deleted: true, _id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: 'Could not delete the product: ' + err.message });
  }
});

// Task 1: GET /products returns the products from MongoDB as JSON.
app.use('/products', productsRouter);

// A broken JSON body answers with a clear message instead of an HTML error page.
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'The request body is not valid JSON' });
  }
  console.error(err);
  res.status(500).json({ error: err.message });
});

const PORT = process.env.PORT || 3000;

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`Server on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  });
