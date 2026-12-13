# Final Tasks for Practical Exam - Section 6

Big Data Course

Deadline: Tuesday, 22 December 2026 (the last section)

## Your Project

Build a small website with a back-end and a database.
Choose your own idea.

Your idea must have at least 3 fields (for example: name, price, category).

## What Your Project Must Have

Setup
- Node.js, npm and MongoDB are installed and your server starts without errors.
- Your server is connected to MongoDB, and the database has some first data.

Front-end
- Written with HTML, CSS and JavaScript.
- It must look good: a title, colors, clear spaces, and it opens well on a phone.

Back-end and database
- Show: the page shows the data from MongoDB in a table or cards.
- Add: a form sends a POST request, and the server saves the new item in MongoDB.
  If an important field is empty, the server says no (status 400).
- Edit and Delete: every item has an Edit button (PATCH) and a Delete button (DELETE).
  Handle errors: item not found (404) and wrong id (400).
- Every operation is connected to the server and MongoDB. No data is written inside the page.
- No errors in the browser console or the terminal.

Docker
- A `Dockerfile`, a `docker-compose.yml` (web, mongo, volume), a `.env` file and a `.dockerignore` file.
- Your project starts with: `docker compose up --build`

## What to Deliver

Put everything inside your project folder:
- All the project files.
- Pictures of your project running, in a folder called `pictures`
  (or one PDF file with these pictures). Show:
  1. the page with the data
  2. after adding an item
  3. after editing an item
  4. after deleting an item
  5. the data in Compass
  6. the terminal after `docker compose up --build`

## How to Deliver Your Work

1. Fork this repository: https://github.com/amiramahmoud77/bigdata-practical-submissions
2. Make a folder with your **full name** (example: `ahmed-mohamed-ali`).
3. Put your project inside your folder. Work only inside your folder.
4. Open a Pull Request to this repository. Write your full name in the title.

## Do Not Push

- The `node_modules` folder
- The `.env` file (add both to `.gitignore`)
- Another student's work
