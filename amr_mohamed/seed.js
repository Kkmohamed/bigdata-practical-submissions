require('dotenv').config();
const { connectDB, students } = require('./config/db');

const firstData = [
  { name: 'Ahmed Ali',    email: 'ahmed@example.com',   age: 20, course: 'Big Data' },
  { name: 'Sara Hassan',  email: 'sara@example.com',    age: 21, course: 'Big Data' },
  { name: 'Omar Khaled',  email: 'omar@example.com',    age: 19, course: 'Big Data' },
  { name: 'Mona Samir',   email: 'mona@example.com',    age: 22, course: 'Big Data' },
  { name: 'Youssef Adel', email: 'youssef@example.com', age: 20, course: 'Big Data' }
];

async function seedIfEmpty() {
  const count = await students().countDocuments();
  if (count > 0) return false;
  await students().insertMany(firstData);
  return true;
}

module.exports = { seedIfEmpty };

if (require.main === module) {
  connectDB()
    .then(seedIfEmpty)
    .then(function (added) {
      console.log(added ? 'Seeded 5 students' : 'Data already exists');
      process.exit(0);
    })
    .catch(function (err) {
      console.error('Seed failed:', err.message);
      process.exit(1);
    });
}
