// كل حاجات /students: عرض + إضافة + تعديل + مسح
const express = require('express');
const { ObjectId } = require('mongodb');
const { getDB } = require('../config/db');

const router = express.Router();

function studentsCollection() {
  return getDB().collection('students');
}

// بنحول الـ id من نص لـ ObjectId، ولو الـ id غلط بنرجع null
function toObjectId(id) {
  try {
    return new ObjectId(id);
  } catch (err) {
    return null;
  }
}

// ===== تاسك 2: GET /students (كل الطلاب) =====
router.get('/', async function (req, res) {
  try {
    const students = await studentsCollection().find().toArray();
    res.json(students);
  } catch (err) {
    res.status(500).json({ error: 'مشكلة في السيرفر: ' + err.message });
  }
});

// ===== تاسك 3: POST /students (إضافة طالب) =====
router.post('/', async function (req, res) {
  try {
    const name = (req.body.name || '').trim();
    const email = (req.body.email || '').trim();
    const age = Number(req.body.age);
    const course = (req.body.course || 'Big Data').trim();

    if (!name || !email || !age) {
      return res.status(400).json({ error: 'الاسم والإيميل والسن مطلوبين' });
    }

    const newStudent = { name: name, email: email, age: age, course: course };
    const result = await studentsCollection().insertOne(newStudent);

    res.status(201).json({ _id: result.insertedId, name: name, email: email, age: age, course: course });
  } catch (err) {
    res.status(500).json({ error: 'مشكلة في السيرفر: ' + err.message });
  }
});

// ===== تاسك 4: PATCH /students/:id (تعديل طالب) =====
router.patch('/:id', async function (req, res) {
  try {
    const _id = toObjectId(req.params.id);
    if (!_id) {
      return res.status(400).json({ error: 'الـ ID غلط' });
    }

    // بناخد بس الحقول اللي اتبعتت في الطلب
    const changes = {};
    if (req.body.name !== undefined) changes.name = String(req.body.name).trim();
    if (req.body.email !== undefined) changes.email = String(req.body.email).trim();
    if (req.body.age !== undefined) changes.age = Number(req.body.age);
    if (req.body.course !== undefined) changes.course = String(req.body.course).trim();

    if (Object.keys(changes).length === 0) {
      return res.status(400).json({ error: 'مفيش حاجة تتعدل' });
    }

    const result = await studentsCollection().updateOne({ _id: _id }, { $set: changes });
    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'الطالب مش موجود' });
    }

    res.json({ ok: true, changes: changes });
  } catch (err) {
    res.status(500).json({ error: 'مشكلة في السيرفر: ' + err.message });
  }
});

// ===== تاسك 4: DELETE /students/:id (مسح طالب) =====
router.delete('/:id', async function (req, res) {
  try {
    const _id = toObjectId(req.params.id);
    if (!_id) {
      return res.status(400).json({ error: 'الـ ID غلط' });
    }

    const result = await studentsCollection().deleteOne({ _id: _id });
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'الطالب مش موجود' });
    }

    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'مشكلة في السيرفر: ' + err.message });
  }
});

module.exports = router;
