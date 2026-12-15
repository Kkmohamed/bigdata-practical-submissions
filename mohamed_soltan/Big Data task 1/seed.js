require("dotenv").config();
const { connectToDb, getDb } = require("./db");

const COLLECTION_NAME = process.env.COLLECTION_NAME || "items";

const initialData = [
  {
    Name: "Mohamed",
    semester: "one",
    GPA: "3.9",
    id: "2245"
    
  },
  {
    Name: "Ali",
    semester: "two",
    GPA: "2.4",
    id: "1947"
  },
  {
   Name: "Ahmed",
    semester: "one",
    GPA: "3.5",
    id: "3345"
  },
];

async function seedDatabase() {
  try {
    await connectToDb();
    const db = getDb();
    const collection = db.collection(COLLECTION_NAME);
    await collection.deleteMany({});

    const existingCount = await collection.countDocuments();
    if (existingCount > 0) {
      console.log(`Collection "${COLLECTION_NAME}" already has ${existingCount} documents. Seed skipped.`);
      process.exit(0);
    }

    const result = await collection.insertMany(initialData);
    console.log(`Inserted ${result.insertedCount} initial documents into "${COLLECTION_NAME}".`);
    process.exit(0);
  } catch (err) {
    console.error("Seed error:", err.message);
    process.exit(1);
  }
}

seedDatabase();