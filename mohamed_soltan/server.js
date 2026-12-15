require("dotenv").config();
const express = require("express");
const path = require("path");
const { ObjectId } = require("mongodb");
const { connectToDb, getDb } = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;
const COLLECTION_NAME = process.env.COLLECTION_NAME || "products";

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", async (req, res) => {
  try {
    const db = getDb();
    const count = await db.collection(COLLECTION_NAME).countDocuments();
    res.json({
      status: "ok",
      database: db.databaseName,
      collection: COLLECTION_NAME,
      count,
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

app.get("/api/items", async (req, res) => {
  try {
    const db = getDb();
    const items = await db.collection(COLLECTION_NAME).find({}).toArray();
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/items", async (req, res) => {
  try {
    const db = getDb();
    const { name, price, category } = req.body;

    if (
      !name ||
      String(name).trim() === "" ||
      price === undefined ||
      String(price).trim() === "" ||
      !category ||
      String(category).trim() === ""
    ) {
      return res.status(400).json({ error: "name, price, and category are required" });
    }

    const parsedPrice = Number(price);
    if (Number.isNaN(parsedPrice)) {
      return res.status(400).json({ error: "price must be a valid number" });
    }

    const newItem = {
      name: String(name).trim(),
      price: parsedPrice,
      category: String(category).trim(),
    };

    const result = await db.collection(COLLECTION_NAME).insertOne(newItem);
    res.status(201).json({
      message: "Product created",
      insertedId: result.insertedId,
      item: { _id: result.insertedId, ...newItem },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch("/api/items/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid product ID format" });
    }

    const db = getDb();
    const { name, price, category } = req.body;
    const updates = {};

    if (name !== undefined && String(name).trim() !== "") {
      updates.name = String(name).trim();
    }
    if (price !== undefined && String(price).trim() !== "") {
      const parsedPrice = Number(price);
      if (Number.isNaN(parsedPrice)) {
        return res.status(400).json({ error: "price must be a valid number" });
      }
      updates.price = parsedPrice;
    }
    if (category !== undefined && String(category).trim() !== "") {
      updates.category = String(category).trim();
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: "No valid fields provided for update" });
    }

    const result = await db
      .collection(COLLECTION_NAME)
      .updateOne({ _id: new ObjectId(id) }, { $set: updates });

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json({ message: "Product updated successfully", modifiedCount: result.modifiedCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/items/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid product ID format" });
    }

    const db = getDb();
    const result = await db
      .collection(COLLECTION_NAME)
      .deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json({ message: "Product deleted successfully", deletedCount: result.deletedCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

connectToDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  });