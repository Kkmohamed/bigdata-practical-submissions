const express = require("express");
const { MongoClient, ObjectId } = require("mongodb");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const url = process.env.MONGO_URL || "mongodb://127.0.0.1:27017";
const dbName = "crud_app";

const client = new MongoClient(url);
let db;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Health check for docker
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

// 1. READ:
app.get("/api/products", async (req, res) => {
  try {
    const products = await db.collection("products").find().toArray();
    res.status(200).json(products);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch products" });
  }
});

// 2. CREATE
app.post("/api/products", async (req, res) => {
  try {
    const { name, category, price } = req.body;

    if (
      !name ||
      !String(name).trim() ||
      !category ||
      !String(category).trim() ||
      price === undefined ||
      price === "" ||
      isNaN(Number(price)) ||
      Number(price) < 0
    ) {
      return res.status(400).json({
        error: "Name, category, and a valid non-negative price are required.",
      });
    }

    const newProduct = {
      name: String(name).trim(),
      category: String(category).trim(),
      price: Number(price),
    };

    const result = await db.collection("products").insertOne(newProduct);
    res.status(201).json({ _id: result.insertedId, ...newProduct });
  } catch (err) {
    res.status(500).json({ error: "Failed to add product" });
  }
});

// 3. UPDATE
app.patch("/api/products/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid product ID format." });
    }

    const { name, category, price } = req.body;
    const updates = {};

    if (name !== undefined) {
      if (!String(name).trim()) {
        return res.status(400).json({ error: "Product name cannot be empty." });
      }
      updates.name = String(name).trim();
    }

    if (category !== undefined) {
      if (!String(category).trim()) {
        return res.status(400).json({ error: "Category cannot be empty." });
      }
      updates.category = String(category).trim();
    }

    if (price !== undefined) {
      if (price === "" || isNaN(Number(price)) || Number(price) < 0) {
        return res
          .status(400)
          .json({ error: "Price must be a valid non-negative number." });
      }
      updates.price = Number(price);
    }

    if (Object.keys(updates).length === 0) {
      return res
        .status(400)
        .json({ error: "No valid fields provided for update." });
    }

    const result = await db
      .collection("products")
      .updateOne({ _id: new ObjectId(id) }, { $set: updates });

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: "Product not found." });
    }

    res.status(200).json({ message: "Product updated successfully." });
  } catch (err) {
    res.status(500).json({ error: "Failed to update product" });
  }
});

// 4. DELETE
app.delete("/api/products/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid product ID format." });
    }

    const result = await db
      .collection("products")
      .deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: "Product not found." });
    }

    res.status(200).json({ message: "Product deleted successfully." });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete product" });
  }
});

async function seedIfEmpty() {
  const collection = db.collection("products");
  const count = await collection.countDocuments();
  if (count === 0) {
    await collection.insertMany([
      { name: "Laptop", price: 15000, category: "Electronics" },
      { name: "Headphones", price: 800, category: "Accessories" },
      { name: "Keyboard", price: 650, category: "Accessories" },
    ]);
    console.log("Seeded initial products automatically.");
  }
}

async function startServer() {
  try {
    await client.connect();
    db = client.db(dbName);
    console.log("Connected to MongoDB successfully");

    await seedIfEmpty();

    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to connect to MongoDB:", err);
    process.exit(1);
  }
}

startServer();
