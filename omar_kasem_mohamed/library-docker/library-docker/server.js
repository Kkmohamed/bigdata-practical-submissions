require("dotenv").config();
const express = require("express");
const path = require("path");
const { MongoClient, ObjectId } = require("mongodb");

const app = express();
const PORT = process.env.PORT || 3000;
const url = process.env.MONGO_URL || "mongodb://127.0.0.1:27017";
const dbName = process.env.DB_NAME || "libraryDB";
const collectionName = process.env.COLLECTION_NAME || "books";

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

let db;

async function connectDB() {
  const client = new MongoClient(url);
  await client.connect();
  db = client.db(dbName);
  console.log("Connected to MongoDB");
}

function parseObjectId(id) {
  if (!ObjectId.isValid(id)) {
    return null;
  }
  return new ObjectId(id);
}

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.get("/api/books", async (req, res) => {
  try {
    const books = await db.collection(collectionName).find({}).toArray();
    res.json(books);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/books", async (req, res) => {
  try {
    const { title, author, year } = req.body;
    if (!title || !author || !year) {
      return res.status(400).json({ error: "All fields are required" });
    }
    const newBook = {
      title: String(title).trim(),
      author: String(author).trim(),
      year: String(year).trim()
    };
    const result = await db.collection(collectionName).insertOne(newBook);
    res.status(201).json({ _id: result.insertedId, ...newBook });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch("/api/books/:id", async (req, res) => {
  try {
    const objectId = parseObjectId(req.params.id);
    if (!objectId) {
      return res.status(400).json({ error: "Invalid ID format" });
    }

    const updates = {};
    if (req.body.title !== undefined) updates.title = String(req.body.title).trim();
    if (req.body.author !== undefined) updates.author = String(req.body.author).trim();
    if (req.body.year !== undefined) updates.year = String(req.body.year).trim();

    if (
      (updates.title !== undefined && !updates.title) ||
      (updates.author !== undefined && !updates.author) ||
      (updates.year !== undefined && !updates.year)
    ) {
      return res.status(400).json({ error: "Updated fields cannot be empty" });
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: "No valid fields provided" });
    }

    const result = await db
      .collection(collectionName)
      .findOneAndUpdate(
        { _id: objectId },
        { $set: updates },
        { returnDocument: "after" }
      );

    if (!result) {
      return res.status(404).json({ error: "Book not found" });
    }

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/books/:id", async (req, res) => {
  try {
    const objectId = parseObjectId(req.params.id);
    if (!objectId) {
      return res.status(400).json({ error: "Invalid ID format" });
    }

    const result = await db.collection(collectionName).deleteOne({ _id: objectId });
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: "Book not found" });
    }

    res.json({ message: "Book deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => console.error(err));
