# Big Data Practical — Students CRUD

Node.js + Express + MongoDB + Docker.

## Fields
name, email, age, course

## Routes
- `GET /students` — كل الطلبة
- `POST /students` — إضافة (400 لو الاسم أو الإيميل أو السن ناقص)
- `PATCH /students/:id` — تعديل (400 لو الـ id غلط، 404 لو الطالب مش موجود)
- `DELETE /students/:id` — مسح (نفس الأخطاء)

## Run with Docker
```
docker compose up --build
```
Then open http://localhost:3000

## Run locally (without Docker)
```
npm install
npm start
```
