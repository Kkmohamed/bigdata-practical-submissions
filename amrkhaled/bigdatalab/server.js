
require('dotenv').config();

const path = require('path');
const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';
const DB_NAME = process.env.DB_NAME || 'bigdata_lab2';
const COLLECTION = 'students';

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

let collection;


function badId(res) {
    return res.status(400).json({ error: 'Invalid id format' });
}

function notFound(res) {
    return res.status(404).json({ error: 'Student not found' });
}

function clean(body) {
    const out = {};

    if (typeof body.name === 'string') {
        out.name = body.name.trim();
    }

    if (typeof body.code === 'string') {
        out.code = body.code.trim();
    }

    if (typeof body.department === 'string') {
        out.department = body.department.trim();
    }

    if (body.gpa !== undefined && body.gpa !== '') {
        out.gpa = Number(body.gpa);
    }

    return out;
}


app.get('/students', async (req, res) => {
    try {
        const docs = await collection.find({})
            .sort({ _id: 1 })
            .toArray();

        res.json(docs);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


app.get('/students/:id', async (req, res) => {
    if (!ObjectId.isValid(req.params.id)) {
        return badId(res);
    }

    try {
        const doc = await collection.findOne({
            _id: new ObjectId(req.params.id)
        });

        if (!doc) {
            return notFound(res);
        }

        res.json(doc);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


app.post('/students', async (req, res) => {
    const doc = clean(req.body || {});

    if (!doc.name) {
        return res.status(400).json({
            error: 'name is required'
        });
    }

    try {
        const result = await collection.insertOne(doc);

        res.status(201).json({
            _id: result.insertedId,
            ...doc
        });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


app.patch('/students/:id', async (req, res) => {
    if (!ObjectId.isValid(req.params.id)) {
        return badId(res);
    }

    const changes = clean(req.body || {});

    if (Object.keys(changes).length === 0) {
        return res.status(400).json({
            error: 'Nothing to update'
        });
    }

    try {
        const result = await collection.findOneAndUpdate(
            { _id: new ObjectId(req.params.id) },
            { $set: changes },
            { returnDocument: 'after' }
        );

        if (!result) {
            return notFound(res);
        }

        res.json(result);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
app.delete('/students/:id', async (req, res) => {
    if (!ObjectId.isValid(req.params.id)) {
        return badId(res);
    }

    try {
        const result = await collection.findOneAndDelete({
            _id: new ObjectId(req.params.id)
        });

        if (!result) {
            return notFound(res);
        }

        res.json({
            deleted: true,
            course: result
        });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

async function start() {
    const client = new MongoClient(MONGO_URI);

    await client.connect();

    collection = client.db(DB_NAME).collection(COLLECTION);

    if ((await collection.countDocuments({})) === 0) {
        await collection.insertMany([
            {
                name: 'Youssef Abdelrahman',
                code: '20230117',
                department: 'Computer Science',
                gpa: 3.4
            },
            {
                name: 'Malak Hesham',
                code: '20230042',
                department: 'Information Systems',
                gpa: 3.9
            },
            {
                name: 'Nada Ashraf',
                code: '20230091',
                department: 'Data Science',
                gpa: 3.7
            }
        ]);

        console.log('Collection was empty, seeded 3 starter students.');
    }

    app.listen(PORT, () => {
        console.log(`Server running: http://localhost:${PORT}`);
        console.log(`MongoDB: ${MONGO_URI} / database: ${DB_NAME}`);
    });
}

start().catch((err) => {
    console.error('Could not start server:', err.message);
    process.exit(1);
});
