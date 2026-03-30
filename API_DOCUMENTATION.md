# Intern Management System - Setup & API Documentation

## System Overview

This is a full-stack MERN (MongoDB, Express, React, Node.js) application for managing interns, mentors, tasks, and cohorts.

## Prerequisites

- Node.js v18+ 
- MongoDB Atlas account (or local MongoDB)
- npm or yarn package manager

## Installation & Setup

### 1. Clone/Download the Project
```bash
cd d:\InternProjects\Intern_Managment_System
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
Create or verify `.env` file in the root directory with:
```
MONGODB_URI=mongodb+srv://Prajwal:Prajwal07@interns.1ix9dy3.mongodb.net/?appName=Interns
VITE_API_URL=http://localhost:5000
JWT_SECRET=your-secret-key-here
ADMIN_REGISTRATION_KEY=admin-secret-key-change-this
PORT=5000
```

### 4. Database Setup
Seed the database with default accounts:
```bash
npm run seed
```

**Default Credentials:**
- Admin: `admin@internship.com` / `admin123`
- Mentor: `mentor@internship.com` / `mentor123`

**IMPORTANT:** Change these passwords in production!

## Running the Application

### Terminal 1 - Backend Server
```bash
npm run server
```
- Runs on `http://localhost:5000`
- Connects to MongoDB automatically

### Terminal 2 - Frontend Development Server
```bash
npm run dev
```
- Runs on `http://localhost:5173`
- Opens browser automatically

## Project Structure

```
├── backend/
│   ├── server.js                 # Express server setup
│   ├── models/
│   │   ├── User.js              # User schema (admin/mentor/intern)
│   │   ├── Task.js              # Task schema
│   │   ├── Cohort.js            # Cohort/batch schema
│   │   └── Feedback.js          # Feedback schema
│   ├── routes/
│   │   ├── auth.js              # Auth endpoints
│   │   ├── tasks.js             # Task CRUD endpoints
│   │   ├── users.js             # User management endpoints
│   │   ├── cohorts.js           # Cohort management endpoints
│   │   └── feedback.js          # Feedback endpoints
│   ├── middleware/
│   │   └── auth.js              # JWT authentication middleware
│   └── scripts/
│       └── seedUsers.js         # Database seeding script
├── src/
│   ├── components/              # Reusable components
│   ├── context/                 # React context (Auth, Theme)
│   ├── pages/                   # Page components
│   ├── services/
│   │   └── api.js              # Axios API client
│   └── main.jsx                # App entry point
└── .env                        # Environment variables
```

## API Endpoints

### Authentication

#### Login
```
POST /api/auth/login
Body: { email, password, role }
Response: { token, user }
```

#### Signup (Interns Only)
```
POST /api/auth/signup
Body: { name, email, password, confirm }
Response: { token, user }
```

#### Create Mentor (Admin Only)
```
POST /api/auth/create-mentor
Headers: Authorization: Bearer <token>
Body: { name, email, password, confirm }
Response: { user }
```

---

### Tasks

#### Get All Tasks
```
GET /api/tasks
Query: ?status=In Progress&priority=High&assignedTo=<id>
Response: [{ _id, title, description, priority, status, progress, assignedTo, createdBy, dueDate, ... }]
```

#### Get Task by ID
```
GET /api/tasks/:id
Response: { task details }
```

#### Create Task (Admin/Mentor Only)
```
POST /api/tasks
Body: { title, description, priority, assignedTo, startDate, dueDate, cohort }
Response: { task }
```

#### Update Task
```
PUT /api/tasks/:id
Body: { title, description, priority, status, progress, dueDate }
Response: { task }
```

#### Delete Task
```
DELETE /api/tasks/:id
Response: { message }
```

#### Get My Tasks (Intern)
```
GET /api/tasks/user/my-tasks
Response: [ user's assigned tasks ]
```

---

### Users/Interns

#### Get All Interns
```
GET /api/users
Response: [ { _id, name, email, role, createdAt } ]
```

#### Get Intern by ID
```
GET /api/users/:id
Response: { user details }
```

#### Get All Mentors
```
GET /api/users/list/mentors
Response: [ mentors ]
```

#### Admin Statistics
```
GET /api/users/stats/admin
Response: { totalInterns, totalMentors, totalAdmins, totalUsers }
```

#### Update User (Admin Only)
```
PUT /api/users/:id
Body: { name, email }
Response: { user }
```

#### Delete User (Admin Only)
```
DELETE /api/users/:id
Response: { message }
```

---

### Cohorts

#### Get All Cohorts
```
GET /api/cohorts
Response: [ { _id, name, startDate, endDate, description, interns, mentors, status, ... } ]
```

#### Get Cohort by ID
```
GET /api/cohorts/:id
Response: { cohort details with populated interns and mentors }
```

#### Create Cohort (Admin Only)
```
POST /api/cohorts
Body: { name, startDate, endDate, description }
Response: { cohort }
```

#### Update Cohort (Admin Only)
```
PUT /api/cohorts/:id
Body: { name, startDate, endDate, description, status }
Response: { cohort }
```

#### Add Intern to Cohort (Admin Only)
```
POST /api/cohorts/:id/add-intern
Body: { internId }
Response: { cohort }
```

#### Add Mentor to Cohort (Admin Only)
```
POST /api/cohorts/:id/add-mentor
Body: { mentorId }
Response: { cohort }
```

#### Delete Cohort (Admin Only)
```
DELETE /api/cohorts/:id
Response: { message }
```

---

### Feedback

#### Get Feedback
```
GET /api/feedback
Query: ?internId=<id>&mentorId=<id>&status=Given
Response: [ feedback records ]
```

#### Create Feedback (Mentor Only)
```
POST /api/feedback
Body: { task, intern, rating, comment }
Response: { feedback }
```

#### Update Feedback (Mentor Only)
```
PUT /api/feedback/:id
Body: { rating, comment }
Response: { feedback }
```

---

## User Roles & Permissions

### Admin
- ✅ Full system access
- ✅ Create/edit/delete mentors, cohorts, users
- ✅ View all tasks and statistics
- ✅ System configuration

### Mentor
- ✅ View assigned interns
- ✅ Create and manage tasks for interns
- ✅ Provide feedback on intern tasks
- ✅ Track intern progress

### Intern
- ✅ View assigned tasks
- ✅ Update task progress
- ✅ View feedback from mentors
- ✅ Update own profile

---

## Features Implemented

### Frontend
- [x] Authentication system (Login/Signup)
- [x] Role-based dashboards (Admin/Mentor/Intern)
- [x] Task management interface
- [x] Intern management interface
- [x] Admin settings panel
- [x] Dark/Light theme support
- [x] Logout functionality

### Backend
- [x] User authentication with JWT
- [x] Task CRUD operations
- [x] User management
- [x] Cohort management
- [x] Feedback system
- [x] Role-based access control
- [x] Database relationships
- [x] Error handling

---

## Testing the System

### 1. Start the Backend
```bash
npm run server
```

### 2. Start the Frontend
```bash
npm run dev
```

### 3. Access the Application
Open browser to `http://localhost:5173`

### 4. Test with Default Credentials

**As Admin:**
- Email: `admin@internship.com`
- Password: `admin123`
- Access: Admin Dashboard, Settings, User Management

**As Mentor:**
- Email: `mentor@internship.com`
- Password: `mentor123`
- Access: Mentor Dashboard, Task Management

**As Intern:**
- Create account: Click "Create Account" button
- Access: Intern Dashboard, My Tasks

---

## Troubleshooting

### Port 5000 Already in Use
```bash
# Find process using port 5000
netstat -ano | findstr :5000

# Kill the process
taskkill /PID <PID> /F
```

### MongoDB Connection Error
- Verify `MONGODB_URI` in `.env`
- Check MongoDB Atlas IP whitelist includes your IP
- Ensure network connectivity

### Frontend Not Loading Data
- Check browser console for errors
- Verify backend is running on port 5000
- Check `VITE_API_URL` in `.env`

### CORS Errors
- Backend has CORS enabled for all origins
- Verify `npm run server` is running

---

## Production Deployment

1. **Change Credentials**
   - Update admin and mentor passwords
   - Change `JWT_SECRET`
   - Update `ADMIN_REGISTRATION_KEY`

2. **Environment Variables**
   - Update `VITE_API_URL` to production server
   - Use production MongoDB URI

3. **Build Frontend**
   ```bash
   npm run build
   ```

4. **Deploy**
   - Backend: Deploy to service like Heroku, Railway, or AWS
   - Frontend: Deploy built files to CDN or static hosting

---

## Database Models

### User
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: 'admin' | 'mentor' | 'intern',
  timestamps
}
```

### Task
```javascript
{
  title: String,
  description: String,
  priority: 'Low' | 'Medium' | 'High',
  status: 'Not Started' | 'In Progress' | 'Completed',
  progress: Number (0-100),
  assignedTo: User reference,
  createdBy: User reference,
  startDate: Date,
  dueDate: Date,
  cohort: Cohort reference,
  timestamps
}
```

### Cohort
```javascript
{
  name: String (unique),
  startDate: Date,
  endDate: Date,
  description: String,
  interns: [User references],
  mentors: [User references],
  status: 'Planning' | 'Active' | 'Completed',
  timestamps
}
```

### Feedback
```javascript
{
  task: Task reference,
  intern: User reference,
  mentor: User reference,
  rating: Number (1-5),
  comment: String,
  status: 'Pending' | 'Given',
  timestamps
}
```

---

## Key Features

✨ **Complete Authentication System**
- JWT-based token authentication
- Role-based access control
- Secure password hashing with bcryptjs

📊 **Task Management**
- Create, read, update, delete tasks
- Priority and status tracking
- Progress monitoring
- Task assignment to interns

👥 **User Management**
- Create interns (self-signup)
- Create mentors (admin only)
- View and manage all users
- Delete users (except last admin)

📚 **Cohort Management**
- Create internship batches
- Assign interns and mentors to cohorts
- Track cohort status
- Date-based cohort management

📝 **Feedback System**
- Mentors provide feedback on tasks
- Rating system (1-5 stars)
- Comment section
- Track feedback status

🎨 **UI/UX Features**
- Dark/Light theme toggle
- Responsive design
- Sidebar navigation
- Real-time error messages
- Loading states

---

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review API endpoint documentation
3. Check browser console for errors
4. Verify MongoDB connection
5. Ensure backend server is running

---

**Version:** 1.0.0  
**Last Updated:** January 21, 2026  
**Status:** Production Ready ✅
