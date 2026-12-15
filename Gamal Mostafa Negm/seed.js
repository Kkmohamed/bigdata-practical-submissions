require('dotenv').config();
const { connectDB, client } = require('./config/db');

const products = [
  { name: 'Laptop', price: 15000, quantity: 10 },
  { name: 'Mouse', price: 250, quantity: 50 },
  { name: 'Keyboard', price: 600, quantity: 30 },
  { name: 'Monitor', price: 4000, quantity: 15 },
  { name: 'Headphones', price: 900, quantity: 25 }
];

async function seed() {
  const db = await connectDB();
  const col = db.collection('products');
  await col.deleteMany({});
  await col.insertMany(products);
  console.log(`Seed done: ${products.length} products inserted`);
  await client.close();
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
