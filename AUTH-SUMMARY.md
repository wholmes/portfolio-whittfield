# 🔐 AUTHENTICATION ADDED!

Your Portfolio CMS now has secure login protection for the admin area.

## Quick Setup

```bash
# 1. Install
npm install

# 2. Initialize database
npm run init-db

# 3. Create admin user
npm run create-admin
# Enter username: admin
# Enter password: yourpassword

# 4. Start server
npm start

# 5. Login
# Open: http://localhost:3001/login
```

## What's Protected

✅ **Admin Panel** - Requires login
- Edit hero, about, contact
- Add/edit/delete projects
- All content management

✅ **All Modification APIs**
- PUT /api/hero
- PUT /api/about
- PUT /api/contact
- POST/PUT/DELETE /api/projects

## What's Public

✅ **Portfolio** - No login needed
- http://localhost:3001/portfolio
- Anyone can view

✅ **Read APIs** - No login needed
- GET /api/hero
- GET /api/about
- GET /api/contact
- GET /api/projects
- GET /api/icons

## Features

🔒 **Secure Authentication**
- Bcrypt password hashing
- Session management
- 24-hour session duration
- Auto-redirect protection

🔑 **Easy Management**
- Simple command to create users
- Password reset via same command
- Clean login interface
- Logout button in admin

## Files Added

- `public/login.html` - Login page
- `create-admin.js` - User creation script
- `AUTHENTICATION.md` - Full documentation

## Changes to Existing Files

- `server.js` - Auth middleware added
- `admin.html` - Logout button added
- `admin.js` - Auth check added
- `package.json` - New dependencies

## Usage

### First Time Setup

```bash
npm install
npm run init-db
npm run create-admin
npm start
```

### Login

Go to: http://localhost:3001/login

### Logout

Click "Logout" button in admin panel

### Add More Users

```bash
npm run create-admin
```

### Change Password

Run `npm run create-admin` with existing username

## Security

✅ Passwords never stored in plain text
✅ Bcrypt hashing (10 rounds)
✅ Session-based auth
✅ Protected routes
✅ Secure cookie settings

## Production Notes

For production:
1. Change session secret in server.js
2. Use HTTPS
3. Set secure: true on cookies
4. Consider rate limiting

## See Full Documentation

Read `AUTHENTICATION.md` for complete details.

---

**Your CMS is now secure!** 🎉

Login → Edit → Publish
