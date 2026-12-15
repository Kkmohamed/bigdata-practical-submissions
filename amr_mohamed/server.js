// ============================================================
// مشروع البيج داتا: تاسك 1 و 2 و 3 و 4 في ملف واحد
// التشغيل: npm start  ثم افتح  http://localhost:3000
// ============================================================

require('dotenv').config(); // بيقرا ملف .env لو موجود
const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');

// 1) الإعدادات: بنقراها من .env، ولو مش موجود بنستخدم القيم اللي تحت
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';
const DB_NAME = process.env.DB_NAME || 'bigdata_lab';

const app = express();
app.use(express.json()); // عشان req.body يشتغل مع POST و PATCH

let db; // هنا بنحفظ الداتابيز بعد ما نتصل

// 2) البيدج بقت في ملف لوحدها اسمه index.html جانب server.js
//    السيرفر بيبعتها لما حد يفتح localhost:3000
const path = require('path'); // عشان نلاقي ملف index.html اللي جانب server.js
const fs = require('fs');

// 3) لما تفتح localhost:3000 بنرجع البيدج
app.get('/', function (req, res) {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// 4) أدوات صغيرة بنستخدمها تحت
function students() {
  return db.collection('students');
}

// بنحول الـ id من نص لـ ObjectId، ولو الـ id غلط بنرجع null
function toObjectId(id) {
  try {
    return new ObjectId(id);
  } catch (e) {
    return null;
  }
}

// ===== تاسك 2: GET /students (كل الطلاب) =====
app.get('/students', async function (req, res) {
  try {
    const list = await students().find().toArray();
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: 'مشكلة في السيرفر: ' + err.message });
  }
});

// ===== تاسك 3: POST /students (إضافة طالب) =====
app.post('/students', async function (req, res) {
  try {
    const name = (req.body.name || '').trim();
    const email = (req.body.email || '').trim();
    const age = Number(req.body.age);
    const course = (req.body.course || 'Big Data').trim();

    if (!name || !email || !age) {
      return res.status(400).json({ error: 'الاسم والإيميل والسن مطلوبين' });
    }

    const newStudent = { name: name, email: email, age: age, course: course };
    const result = await students().insertOne(newStudent);

    res.status(201).json({ _id: result.insertedId, name: name, email: email, age: age, course: course });
  } catch (err) {
    res.status(500).json({ error: 'مشكلة في السيرفر: ' + err.message });
  }
});

// ===== تاسك 4: PATCH /students/:id (تعديل طالب) =====
app.patch('/students/:id', async function (req, res) {
  try {
    const _id = toObjectId(req.params.id);
    if (!_id) {
      return res.status(400).json({ error: 'الـ ID غلط' });
    }

    // بناخد الحقول اللي اتبعتت بس
    const changes = {};
    if (req.body.name !== undefined) changes.name = String(req.body.name).trim();
    if (req.body.email !== undefined) changes.email = String(req.body.email).trim();
    if (req.body.age !== undefined) changes.age = Number(req.body.age);
    if (req.body.course !== undefined) changes.course = String(req.body.course).trim();

    if (Object.keys(changes).length === 0) {
      return res.status(400).json({ error: 'مفيش حاجة تتعدل' });
    }

    const result = await students().updateOne({ _id: _id }, { $set: changes });
    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'الطالب مش موجود' });
    }

    res.json({ ok: true, changes: changes });
  } catch (err) {
    res.status(500).json({ error: 'مشكلة في السيرفر: ' + err.message });
  }
});

// ===== تاسك 4: DELETE /students/:id (مسح طالب) =====
app.delete('/students/:id', async function (req, res) {
  try {
    const _id = toObjectId(req.params.id);
    if (!_id) {
      return res.status(400).json({ error: 'الـ ID غلط' });
    }

    const result = await students().deleteOne({ _id: _id });
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'الطالب مش موجود' });
    }

    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'مشكلة في السيرفر: ' + err.message });
  }
});

// 5) لو الكوليكشن فاضي بندخل 5 طلاب، عشان الصفحة يبان فيها داتا من أول مرة
async function seedIfEmpty() {
  const count = await students().countDocuments();
  if (count > 0) return;

  await students().insertMany([
    { name: 'Ahmed Ali',    email: 'ahmed@example.com',   age: 20, course: 'Big Data' },
    { name: 'Sara Hassan',  email: 'sara@example.com',    age: 21, course: 'Big Data' },
    { name: 'Omar Khaled',  email: 'omar@example.com',    age: 19, course: 'Big Data' },
    { name: 'Mona Samir',   email: 'mona@example.com',    age: 22, course: 'Big Data' },
    { name: 'Youssef Adel', email: 'youssef@example.com', age: 20, course: 'Big Data' }
  ]);
  console.log('Seeded 5 students');
}

// 6) التشغيل: نتصل بمونجو، وبعدين نشغل السيرفر
if (!fs.existsSync(path.join(__dirname, 'index.html'))) {
  console.log('WARNING: مفيش ملف index.html جانب server.js — الصفحة مش هتفتح');
}

async function start() {
  const client = new MongoClient(MONGO_URI);
  await client.connect();
  db = client.db(DB_NAME);
  console.log('Connected to MongoDB:', DB_NAME);

  await seedIfEmpty();

  app.listen(PORT, function () {
    console.log('Server running on http://localhost:' + PORT);
  });
}

start().catch(function (err) {
  console.error('MongoDB connection failed:', err.message);
  process.exit(1);
});
