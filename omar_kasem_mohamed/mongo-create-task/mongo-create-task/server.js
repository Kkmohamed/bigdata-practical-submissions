require("dotenv").config();
const express = require("express");
const path = require("path");
const { MongoClient } = require("mongodb");

const app = express();
const PORT = process.env.PORT || 3000;
const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017";
const dbName = process.env.DB_NAME || "studentDB";
const collectionName = process.env.COLLECTION_NAME || "students";

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

let db;

async function connectDB() {
  const client = new MongoClient(uri);
  await client.connect();
  db = client.db(dbName);
  console.log("Connected to MongoDB");
}

app.get("/api/items", async (req, res) => {
  try {
    const items = await db.collection(collectionName).find({}).toArray();
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/items", async (req, res) => {
  try {
    const { name, department, grade } = req.body;
    if (!name || !department || !grade) {
      return res.status(400).json({ error: "All fields are required" });
    }
    const newItem = { name, department, grade };
    const result = await db.collection(collectionName).insertOne(newItem);
    res.status(201).json({ _id: result.insertedId, ...newItem });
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
