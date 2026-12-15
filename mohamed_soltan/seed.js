require("dotenv").config();
const { connectToDb, getDb } = require("./db");

const COLLECTION_NAME = process.env.COLLECTION_NAME || "products";

const initialProducts = [
  { name: "Wireless Mouse", price: 25, category: "Electronics" },
  { name: "Cotton Hoodie", price: 45, category: "Fashion" },
  { name: "Coffee Mug", price: 12, category: "Home" },
  { name: "Running Shoes", price: 80, category: "Sports" },
];

async function seedProducts() {
  try {
    await connectToDb();
    const db = getDb();
    const collection = db.collection(COLLECTION_NAME);

    const existingCount = await collection.countDocuments();
    if (existingCount > 0) {
      console.log(`Collection "${COLLECTION_NAME}" already has ${existingCount} documents. Skipping seed.`);
      process.exit(0);
    }

    const result = await collection.insertMany(initialProducts);
    console.log(`Inserted ${result.insertedCount} initial products into "${COLLECTION_NAME}".`);
    process.exit(0);
  } catch (err) {
    console.error("Seed failed:", err.message);
    process.exit(1);
  }
}

seedProducts();