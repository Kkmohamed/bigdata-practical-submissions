require("dotenv").config();
const { MongoClient } = require("mongodb");

const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017";
const dbName = process.env.DB_NAME || "crud_app_db";

const client = new MongoClient(uri);
let db;

async function connectToDb() {
  await client.connect();
  db = client.db(dbName);
  console.log("Connected to MongoDB");
}

function getDb() {
  return db;
}

module.exports = { connectToDb, getDb };