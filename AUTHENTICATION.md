# 🔐 Authentication Setup Guide

## Overview

The Portfolio CMS now includes secure authentication to protect the admin panel.

## Features

- ✅ Secure password hashing with bcrypt
- ✅ Session-based authentication
- ✅ Protected admin routes
- ✅ Login/logout functionality
- ✅ Auto-redirect if not authenticated

## Quick Setup

### 1. Install Dependencies

```bash
npm install
```

This will install the new authentication packages:
- `express-session` - Session management
- `bcryptjs` - Password hashing

### 2. Initialize Database

```bash
npm run init-db
```

### 3. Create Admin User

```bash
npm run create-admin
```

You'll be prompted for:
- **Username**: Your admin username
- **Password**: Your admin password (minimum 6 characters)

Example:
```
🔐 Create Admin User

Enter username: admin
Enter password: ******

✅ Admin user created successfully!
Username: admin

🔑 You can now login at: http://localhost:3001/login
```

### 4. Start Server

```bash
npm start
```

### 5. Login

Visit: **http://localhost:3001/login**

Enter your credentials and you'll be redirected to the admin panel.

## Usage

### Access Points

- **Login Page**: http://localhost:3001/login
- **Admin Panel**: http://localhost:3001/admin (requires login)
- **Portfolio**: http://localhost:3001/portfolio (public)

### Login

1. Go to http://localhost:3001/login
2. Enter username and password
3. Click "Login"
4. You'll be redirected to admin panel

### Logout

Click the **Logout** button in the top-right corner of the admin panel.

### Session Duration

Sessions last for **24 hours**. After that, you'll need to login again.

## Creating Additional Admin Users

Run the create-admin script again:

```bash
npm run create-admin
```

If you use the same username, it will update the password.

## Changing Your Password

Run the create-admin script with your existing username:

```bash
npm run create-admin
# Enter your username: admin
# Enter new password: ******
```

This will update your password.

## Security Notes

### What's Protected

All modification endpoints require authentication:
- ✅ `PUT /api/hero` - Update hero
- ✅ `PUT /api/about` - Update about
- ✅ `PUT /api/contact` - Update contact
- ✅ `POST /api/projects` - Create project
- ✅ `PUT /api/projects/:id` - Update project
- ✅ `DELETE /api/projects/:id` - Delete project

### What's Public

These endpoints remain public (read-only):
- ✅ `GET /api/hero`
- ✅ `GET /api/about`
- ✅ `GET /api/contact`
- ✅ `GET /api/projects`
- ✅ `GET /api/icons`

This allows the portfolio to load without authentication.

### Password Security

- Passwords are hashed with bcrypt (10 rounds)
- Never stored in plain text
- Session secrets should be changed in production
- Minimum 6 character password requirement

## Troubleshooting

### "Invalid credentials" error

- Check username and password are correct
- Usernames are case-sensitive
- Make sure you created an admin user

### Automatically redirected to login

- Your session expired (24 hours)
- You're not logged in
- Clear cookies and login again

### Can't access admin panel

- Make sure you're logged in first
- Go to http://localhost:3001/login
- Check browser console for errors

### Forgot password

Run the create-admin script again with your username to reset:

```bash
npm run create-admin
```

## Production Deployment

### Important Security Steps

1. **Change the session secret** in `server.js`:
   ```javascript
   secret: 'your-secret-key-change-this-in-production'
   ```
   Use a strong random string.

2. **Use HTTPS** in production to encrypt traffic

3. **Set secure cookie options**:
   ```javascript
   cookie: {
     secure: true, // Requires HTTPS
     httpOnly: true,
     maxAge: 24 * 60 * 60 * 1000
   }
   ```

4. **Consider rate limiting** to prevent brute force attacks

5. **Enable CORS only for your domain**

## API Changes

### New Endpoints

**POST /api/login**
- Login with username/password
- Returns: `{ success: true, username: "..." }`
- Sets session cookie

**POST /api/logout**
- Destroys session
- Returns: `{ success: true }`

**GET /api/check-auth**
- Check if authenticated
- Returns: `{ authenticated: true/false, username: "..." }`

### Modified Endpoints

All PUT/POST/DELETE endpoints now require authentication.

If not authenticated, returns:
```json
{
  "error": "Authentication required"
}
```

## Database Changes

### New Table: `users`

```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

This table is automatically created when you run `create-admin` for the first time.

## Files Added

- `public/login.html` - Login page
- `create-admin.js` - Script to create admin users
- Updated `server.js` - Authentication middleware
- Updated `admin.js` - Auth check and logout
- Updated `admin.html` - Logout button

## Summary

Your portfolio CMS is now secure! 

1. **Create admin user**: `npm run create-admin`
2. **Login**: http://localhost:3001/login
3. **Edit content**: Protected admin panel
4. **Logout**: Button in admin panel

The portfolio remains public while the admin panel is protected.
