# Big Data Practical - Students CRUD

Node.js + Express + MongoDB + Docker.

## Files

- `server.js` - starts the server
- `config/db.js` - MongoDB connection (task 1)
- `routes/students.js` - GET, POST, PATCH, DELETE (tasks 2, 3, 4)
- `seed.js` - first data
- `public/index.html` - the page
- `public/script.js` - the front-end JavaScript

## Fields

name, email, age, course

## Routes

- `GET /students`
- `POST /students` - 400 if name, email or age is missing
- `PATCH /students/:id` - 400 for a wrong id, 404 if not found
- `DELETE /students/:id` - 400 for a wrong id, 404 if not found

## Run with Docker

```
docker compose up --build
```

Then open http://localhost:3000

## Run without Docker

```
npm install
npm start
```
