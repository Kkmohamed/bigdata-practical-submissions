#  System

A full-stack product system built with Node.js, Express, MongoDB Atlas, and Dockerized using Docker Compose.

## Live Demo Video
Watch the full walkthrough demonstrating the application UI, CRUD operations, MongoDB Compass integration, and Docker container execution:
- **[Watch Project Demo Video on Google Drive](https://drive.google.com/drive/folders/1zZBi69wYGxjiO9pr4JmjKRO7Wg5joqwh?usp=sharing)**

## Screenshots
All required project screenshots (UI operations, MongoDB Compass data, and Docker terminal output) are available inside the [`pictures/`](./pictures) directory.

## Tech Stack
- **Frontend:** HTML5, CSS3, JavaScript
- **Backend:** Node.js, Express.js (MVC Architecture)
- **Database:** MongoDB Atlas
- **Containerization:** Docker & Docker Compose

## How to Run Locally
1. Create a `.env` file in the root directory with your `PORT` and `MONGO_URI`.
2. Run the application using Docker Compose:
   ```bash
   docker compose up --build