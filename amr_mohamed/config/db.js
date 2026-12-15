require('dotenv').config();
const { MongoClient } = require('mongodb');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';
const DB_NAME = process.env.DB_NAME || 'bigdata_lab';

let db = null;

async function connectDB() {
  if (db) return db;
  const client = new MongoClient(MONGO_URI);
  await client.connect();
  db = client.db(DB_NAME);
  return db;
}

function getDB() {
  if (!db) throw new Error('Database not connected');
  return db;
}

function students() {
  return getDB().collection('students');
}

module.exports = { connectDB, getDB, students };
