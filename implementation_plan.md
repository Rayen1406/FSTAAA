# AeroPath — Implementation Plan

Full-stack aerospace learning and certification platform built with Next.js (frontend), Express + Node.js (backend), and MongoDB.

## Proposed Changes

### Phase 1 — Backend Foundation

#### [NEW] [package.json](file:///Users/rayen/Desktop/FSTAAA/backend/package.json)
Express server entry point with dependencies: `express`, `mongoose`, `bcryptjs`, `jsonwebtoken`, `cors`, `dotenv`, `multer`, `pdfkit`, `qrcode`, `express-validator`.

#### [NEW] [server.js](file:///Users/rayen/Desktop/FSTAAA/backend/server.js)
Express app initialization, middleware setup, route mounting, MongoDB connection.

#### [NEW] [.env](file:///Users/rayen/Desktop/FSTAAA/backend/.env)
Environment variables: `MONGO_URI`, `JWT_SECRET`, `PORT`.

---

### Phase 2 — Backend Models

Seven Mongoose models, one per collection:

#### [NEW] [User.js](file:///Users/rayen/Desktop/FSTAAA/backend/models/User.js)
Fields: name, email, password (hashed), role (`student`/`admin`), xp, badges, createdAt.

#### [NEW] [Course.js](file:///Users/rayen/Desktop/FSTAAA/backend/models/Course.js)
Fields: title, description, category, thumbnail, instructor (ref User), lessons[], duration, level, createdAt.

#### [NEW] [Lesson.js](file:///Users/rayen/Desktop/FSTAAA/backend/models/Lesson.js)
Fields: title, course (ref), type (`video`/`document`), content (URL or text), order, duration.

#### [NEW] [Enrollment.js](file:///Users/rayen/Desktop/FSTAAA/backend/models/Enrollment.js)
Fields: user (ref), course (ref), progress (%), completedLessons[], enrolledAt.

#### [NEW] [Quiz.js](file:///Users/rayen/Desktop/FSTAAA/backend/models/Quiz.js)
Fields: title, course (ref), questions[] { question, options[], correctAnswer }, passingScore.

#### [NEW] [Result.js](file:///Users/rayen/Desktop/FSTAAA/backend/models/Result.js)
Fields: user (ref), quiz (ref), course (ref), score, passed, answers[], completedAt.

#### [NEW] [Certificate.js](file:///Users/rayen/Desktop/FSTAAA/backend/models/Certificate.js)
Fields: user (ref), course (ref), certificateId (unique UUID), issuedAt, qrCodeUrl.

---

### Phase 3 — Backend Middleware

#### [NEW] [auth.js](file:///Users/rayen/Desktop/FSTAAA/backend/middleware/auth.js)
JWT verification middleware + `requireAdmin` role guard.

#### [NEW] [validate.js](file:///Users/rayen/Desktop/FSTAAA/backend/middleware/validate.js)
express-validator wrapper to validate request bodies.

#### [NEW] [errorHandler.js](file:///Users/rayen/Desktop/FSTAAA/backend/middleware/errorHandler.js)
Centralized error handling middleware.

---

### Phase 4 — Backend Routes, Controllers, Services

Each feature follows the pattern: Route → Controller → Service → Model.

**Auth** (`/api/auth`)
- POST `/register` — register with name, email, password, role
- POST `/login` — login, returns JWT
- GET `/profile` — get current user info (protected)

**Courses** (`/api/courses`)
- GET `/` — list all (with search & filter)
- GET `/:id` — single course with lessons
- POST `/` — admin create
- PUT `/:id` — admin update
- DELETE `/:id` — admin delete

**Lessons** (`/api/lessons`)
- POST `/` — admin add lesson to course
- PUT `/:id` — admin update
- DELETE `/:id` — admin delete
- PUT `/:id/complete` — student mark complete

**Enrollments** (`/api/enrollments`)
- POST `/` — enroll in course
- GET `/my` — student's enrollments with progress
- GET `/:courseId/progress` — single enrollment progress

**Quizzes** (`/api/quizzes`)
- POST `/` — admin create quiz
- GET `/course/:courseId` — get quiz for course
- POST `/:id/submit` — submit answers, auto-score

**Certificates** (`/api/certificates`)
- POST `/generate` — generate for completed course
- GET `/verify/:certificateId` — public verification
- GET `/my` — student's certificates

**Admin** (`/api/admin`)
- GET `/stats` — dashboard statistics
- GET `/users` — list all users
- PUT `/users/:id` — update user role
- DELETE `/users/:id` — delete user

Files per feature: `routes/<feature>.js`, `controllers/<feature>Controller.js`, `services/<feature>Service.js`

---

### Phase 5 — Frontend Setup (Next.js)

#### [NEW] Frontend project via `npx create-next-app`
Using App Router structure.

#### [NEW] [globals.css](file:///Users/rayen/Desktop/FSTAAA/frontend/app/globals.css)
Dark aerospace theme: deep navy backgrounds, orange accents, white text, modern typography.

#### [NEW] [AuthContext.js](file:///Users/rayen/Desktop/FSTAAA/frontend/context/AuthContext.js)
React context for JWT management, user state, login/logout helpers.

#### [NEW] [api.js](file:///Users/rayen/Desktop/FSTAAA/frontend/services/api.js)
Centralized Axios/fetch wrapper with auth headers for all API calls.

---

### Phase 6 — Frontend Pages

**Auth pages:** Login, Register
**Student pages:** Dashboard, CoursesCatalog, CourseDetail, LessonViewer, QuizPage, Certificates
**Admin pages:** AdminDashboard, ManageCourses, ManageLessons, ManageQuizzes, ManageUsers

Each page calls the API service layer and renders components.

---

### Phase 7 — Frontend Components

Reusable components library:
- `Navbar` — top navigation with auth state
- `Sidebar` — admin side navigation
- `CourseCard` — course preview card
- `ProgressBar` — animated progress indicator
- `StatsCard` — metric card for dashboard
- `QuizQuestion` — single MCQ question
- `CertificateCard` — certificate preview
- `ProtectedRoute` — guards pages by role
- `SearchBar` — course search/filter
- `Footer` — site footer

---

### Phase 8 — Certificate PDF Generation

Using `pdfkit` + `qrcode` on the backend:
1. Generate unique UUID for certificate
2. Generate QR code pointing to `/api/certificates/verify/:id`
3. Build PDF with student name, course title, date, certificate ID, QR image
4. Return PDF as downloadable response

---

## Verification Plan

### Automated Tests

1. **Backend server startup test**
   ```bash
   cd /Users/rayen/Desktop/FSTAAA/backend && node -e "require('./server.js')"
   ```
   Verify server starts without crash.

2. **API endpoint tests via curl** — after starting the server:
   - Register a user: `curl -X POST http://localhost:5000/api/auth/register -H "Content-Type: application/json" -d '{"name":"Test","email":"test@test.com","password":"Test123!"}'`
   - Login: `curl -X POST http://localhost:5000/api/auth/login -H ...`
   - Verify protected route returns 401 without token
   - Create course with admin token
   - Run these as a simple shell script

3. **Frontend build test**
   ```bash
   cd /Users/rayen/Desktop/FSTAAA/frontend && npm run build
   ```
   Verify no compilation errors.

### Browser Verification

- Navigate to http://localhost:3000 and verify:
  - Login/Register pages render
  - Dashboard loads after login
  - Course catalog displays
  - Admin pages accessible with admin role
  - Dark aerospace theme is applied
  - Responsive at mobile viewport

### Manual Verification (User)
- User can sign up → login → browse courses → enroll → watch lesson → take quiz → get certificate
- Admin can create courses, add lessons, create quizzes, view stats
