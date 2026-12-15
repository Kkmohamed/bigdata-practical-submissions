
require('dotenv').config();
const { MongoClient } = require('mongodb');

const students = [
  { name: 'Youssef Abdelrahman', code: '20230117', department: 'Computer Science', gpa: 3.4 },
  { name: 'Malak Hesham', code: '20230042', department: 'Information Systems', gpa: 3.9 },
  { name: 'Karim El-Sayed', code: '20230266', department: 'Computer Science', gpa: 2.8 },
  { name: 'Nada Ashraf', code: '20230091', department: 'Data Science', gpa: 3.7 },
  { name: 'Hossam Tarek', code: '20230305', department: 'Information Systems', gpa: 3.1 },
  { name: 'Salma Mounir', code: '20230188', department: 'Data Science', gpa: 3.6 }
];

async function main() {
  const client = new MongoClient(process.env.MONGO_URI);
  await client.connect();
  const col = client.db(process.env.DB_NAME).collection('students');
  await col.deleteMany({});
  const res = await col.insertMany(students);
  console.log('Seeded', res.insertedCount, 'students into', process.env.DB_NAME);
  await client.close();
}

main().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});