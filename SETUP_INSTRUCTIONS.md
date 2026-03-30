# Intern Management System - Setup Instructions

## Environment Setup

The `.env` file has been created with your MongoDB connection string. All login and signup data is now stored in MongoDB.

### Prerequisites
- Node.js (v14 or higher)
- npm

### Installation & Running

1. **Install dependencies** (already done):
   ```bash
   npm install
   ```

2. **Start the backend server** (open a new terminal):
   ```bash
   npm run server
   ```
   The backend will run on `http://localhost:5000`

3. **Start the frontend development server** (in another terminal):
   ```bash
   npm run dev
   ```
   The frontend will run on `http://localhost:5173`

## Features Implemented

### Database
- MongoDB connected with Mongoose ODM
- User model with email, password, name, and role (admin/mentor/intern)
- Passwords are hashed using bcryptjs

### Authentication
- **Sign Up**: Creates new intern accounts in MongoDB
- **Login**: Validates credentials against MongoDB and returns JWT token
- **JWT Tokens**: Secure token-based authentication for 7 days

### Frontend
- Dynamic login and signup forms
- Loading states and error handling
- Redirects based on user role (admin/mentor/intern)
- Token and user data stored in localStorage

## Database Details

**Connection String**: `mongodb+srv://Prajwal:Prajwal07@interns.1ix9dy3.mongodb.net/?appName=Interns`

**User Schema**:
- `name`: String (required)
- `email`: String (unique, required)
- `password`: String (hashed, required)
- `role`: String (enum: admin/mentor/intern, default: intern)
- `createdAt` & `updatedAt`: Timestamps

## API Endpoints

### POST `/api/auth/signup`
Create a new intern account
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "confirm": "password123"
}
```

### POST `/api/auth/login`
Login with email, password, and role
```json
{
  "email": "john@example.com",
  "password": "password123",
  "role": "intern"
}
```

## File Structure

```
backend/
├── server.js              # Main Express server
├── models/
│   └── User.js           # MongoDB User schema
└── routes/
    └── auth.js           # Authentication routes

src/
├── services/
│   └── api.js           # API client with axios
├── context/
│   └── AuthContext.jsx  # Updated for token auth
├── pages/
│   ├── Login.jsx        # Updated with API calls
│   └── CreateAccount.jsx # Updated with API calls
```

## Environment Variables

`.env` file contains:
- `MONGODB_URI`: MongoDB connection string
- `VITE_API_URL`: Backend API URL (frontend)

## Next Steps

1. Run both servers
2. Test signup with new credentials
3. Test login with created account
4. Data will be persisted in MongoDB
5. JWT tokens manage user sessions
