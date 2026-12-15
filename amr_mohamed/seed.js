// بيمسح الكوليكشن ويدخل داتا مبدئية: npm run seed
require('dotenv').config();
const { connectDB, client } = require('./config/db');

const students = [
  { name: 'Ahmed Ali',    email: 'ahmed@example.com',  age: 20, course: 'Big Data' },
  { name: 'Sara Hassan',  email: 'sara@example.com',   age: 21, course: 'Big Data' },
  { name: 'Omar Khaled',  email: 'omar@example.com',   age: 19, course: 'Big Data' },
  { name: 'Mona Samir',   email: 'mona@example.com',   age: 22, course: 'Big Data' },
  { name: 'Youssef Adel', email: 'youssef@example.com', age: 20, course: 'Big Data' },
];

async function seed() {
  const db = await connectDB();
  const col = db.collection('students');
  await col.deleteMany({});
  const result = await col.insertMany(students);
  console.log(`Seeded ${result.insertedCount} students`);
  await client.close();
}

seed().catch((err) => { console.error(err); process.exit(1); });
