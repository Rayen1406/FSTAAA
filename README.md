# 🛩️ AeroPath — Aerospace Education Platform

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/React-19-61dafb.svg?logo=react)
![Next.js](https://img.shields.io/badge/Next.js-App_Router-black.svg?logo=next.js)
![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg?logo=nodedotjs)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248.svg?logo=mongodb)

> A production-ready, full-stack learning and certification platform purpose-built for aerospace education.

AeroPath provides everything needed to host courses, track student progress, administer quizzes, and issue verifiable digital certificates. Featuring a custom **dark aerospace** UI and a robust scalable backend.

---

## ✨ Features

### 🎓 For Students
*   **Intuitive Dashboard**: Track enrolled courses, active progress, and recent quiz scores.
*   **Course Catalog**: Browse courses by category (Aerodynamics, Navigation, Meteorology, etc.) and difficulty level.
*   **Interactive Lesson Viewer**: seamlessly consume video content and text-based documents.
*   **Gamified Learning**: Earn XP points and unique badges for finishing courses and achieving perfect scores.
*   **Verifiable Certificates**: Download official PDF certificates with embedded, scannable QR codes.

### 💼 For Administrators
*   **Admin Dashboard**: Overview of platform metrics (completion rates, total users, recent enrollments).
*   **User Management**: Easily promote users to admins or delete malicious accounts.
*   **Course Builder**: Create new courses, upload lessons, and structure curriculum.
*   **Quiz Engine**: Build custom multiple-choice quizzes (MCQs) mapped to courses with adjustable passing scores.

---

## 🛠️ Technology Stack

**Frontend:**
*   **Framework**: [Next.js](https://nextjs.org/) (App Router paradigm)
*   **Library**: React 19
*   **Styling**: Pure vanilla CSS modules (custom styling system with zero dependencies)
*   **API Layer**: Native `fetch` wrapper with integrated JWT handling.

**Backend:**
*   **Runtime**: [Node.js](https://nodejs.org/)
*   **Framework**: [Express.js](https://expressjs.com/)
*   **Database**: [MongoDB](https://www.mongodb.com/) via Mongoose ORM
*   **Security**: bcrypt.js (hashing), jsonwebtoken (JWT), express-validator
*   **Utilities**: PDFKit (certificate generation), QRCode (digital verification)

---

## 🚀 Quick Start Guide

### 1. Prerequisites
Ensure you have the following installed on your machine:
*   [Node.js](https://nodejs.org/) (v18 or higher)
*   [MongoDB](https://www.mongodb.com/) (running locally, or an Atlas cluster URI)

### 2. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure your Environment Variables by ensuring the `.env` file exists:
   ```env
   PORT=5001
   MONGO_URI=mongodb://localhost:27017/aeropath
   JWT_SECRET=your_super_secret_jwt_key
   JWT_EXPIRE=7d
   FRONTEND_URL=http://localhost:3000
   ```
4. Start the backend development server:
   ```bash
   npm run dev
   ```
   *(The server will start on `http://localhost:5001` to avoid MacOS AirPlay conflicts)*

### 3. Frontend Setup
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Look at or create `.env.local` to securely route API calls:
   ```env
   NEXT_PUBLIC_API_URL=/api
   ```
4. Start the Next.js development server:
   ```bash
   npm run dev
   ```
   *(The App will run on `http://localhost:3000`)*

---

## 🧪 Testing the Platform

1. **Sign Up**: Navigate to `http://localhost:3000/register` to create a standard student account.
2. **Elevate Permissions**: To test the admin panel, open your MongoDB shell (or MongoDB Compass), locate your user document, and change the `role` field from `"student"` to `"admin"`.
3. **Admin Functions**: Log in, head to the **Admin** tab, create a course, add some lessons, and build a quiz.
4. **Student Functions**: Log back in as a student, enroll in your new course, watch the lessons, and take the quiz to earn your PDF certificate!

---

## 📝 License

This project is licensed under the [MIT License](LICENSE).
