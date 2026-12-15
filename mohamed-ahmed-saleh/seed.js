const { MongoClient } = require("mongodb");

const url = "mongodb://127.0.0.1:27017";
const dbName = "crud_app";

async function seedDatabase() {
  const client = new MongoClient(url);

  try {
    await client.connect();
    console.log("Connected to MongoDB for seeding...");

    const db = client.db(dbName);
    const collection = db.collection("products");

    await collection.deleteMany({});

    const initialData = [
      { name: "Laptop", price: 15000, category: "Electronics" },
      { name: "Headphones", price: 800, category: "Accessories" },
      { name: "Keyboard", price: 650, category: "Accessories" },
    ];

    const result = await collection.insertMany(initialData);
    console.log(`Seeded ${result.insertedCount} items successfully!`);
  } catch (err) {
    console.error("Seed error:", err);
  } finally {
    await client.close();
  }
}

seedDatabase();
