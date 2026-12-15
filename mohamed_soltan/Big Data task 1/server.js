const { ObjectId } = require("mongodb");

require("dotenv").config();
const express = require("express");
const path = require("path");
const { connectToDb, getDb } = require("./db");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const PORT = process.env.PORT || 3001;
const COLLECTION_NAME = process.env.COLLECTION_NAME || "items";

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
    const { Name, semester, GPA, id } = req.body;

    if (!Name || !semester || GPA === undefined || GPA === "") {
      return res.status(400).json({ error: "Name, semester, and GPA are required" });
    }

    const newItem = {
      Name: String(Name).trim(),
      semester: String(semester).trim(),
      GPA: String(GPA).trim(),
      ...(id !== undefined && String(id).trim() !== "" ? { id: String(id).trim() } : {}),
    };

    const result = await db.collection(COLLECTION_NAME).insertOne(newItem);
    res.status(201).json({
      message: "Item created",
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
      return res.status(400).json({ error: "Invalid record ID format" });
    }

    const db = getDb();
    const { Name, semester, semater, GPA, id: studentId } = req.body;
    const semesterValue = semester !== undefined ? semester : semater;

    const updates = {};
    if (Name !== undefined && String(Name).trim() !== "") {
      updates.Name = String(Name).trim();
    }
    if (semesterValue !== undefined && String(semesterValue).trim() !== "") {
      updates.semester = String(semesterValue).trim();
    }
    if (GPA !== undefined && String(GPA).trim() !== "") {
      updates.GPA = String(GPA).trim();
    }
    if (studentId !== undefined) {
      updates.id = String(studentId).trim();
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: "No valid fields provided for update" });
    }

    const result = await db
      .collection(COLLECTION_NAME)
      .updateOne({ _id: new ObjectId(id) }, { $set: updates });

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: "Record not found" });
    }

    res.json({ message: "Record updated successfully", modifiedCount: result.modifiedCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/items/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid record ID format" });
    }

    const db = getDb();
    const result = await db
      .collection(COLLECTION_NAME)
      .deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: "Record not found" });
    }

    res.json({ message: "Record deleted successfully", deletedCount: result.deletedCount });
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
    console.error("Failed to connect to MongoDB:", err.message);
    process.exit(1);
  });