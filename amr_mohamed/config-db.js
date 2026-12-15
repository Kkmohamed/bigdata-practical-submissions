// الاتصال بمونجو (بنعمل connection واحد ونستخدمه في كل المشروع)
const { MongoClient } = require('mongodb');

const client = new MongoClient(process.env.MONGO_URI);
let db;

async function connectDB() {
  await client.connect();
  db = client.db(process.env.DB_NAME);
  console.log('Connected to MongoDB:', process.env.DB_NAME);
  return db;
}

function getDB() {
  if (!db) throw new Error('Database not connected yet');
  return db;
}

module.exports = { connectDB, getDB, client };
