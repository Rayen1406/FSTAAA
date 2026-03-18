# ARCHITECTURE.md

## Overview

Full-stack application using MERN-style architecture.

## Frontend (Next.js)

* Pages
* Components
* Services (API calls)
* State management (Context or Redux)

## Backend (Node.js + Express)

* Routes
* Controllers
* Services
* Models (Mongoose)
* Middleware (auth, validation)

## Database (MongoDB)

Collections:

* Users
* Courses
* Lessons
* Enrollments
* Quizzes
* Results
* Certificates

## API Flow

Client → API Route → Controller → Service → Database → Response

## Authentication Flow

* User logs in
* Server returns JWT
* Client stores token
* Token sent in headers for protected routes

---
