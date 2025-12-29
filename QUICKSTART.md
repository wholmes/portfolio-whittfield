# Portfolio CMS - Quick Start Guide

## 🚀 Get Started in 4 Steps

### 1. Install & Initialize (2 minutes)

```bash
npm install
npm run init-db
```

### 2. Create Admin User 🔐

```bash
npm run create-admin
```

Enter a username and password (min 6 characters).

### 3. Start Server

```bash
npm start
```

Server starts at `http://localhost:3001`

### 4. Login & Edit!

Open: **http://localhost:3001/login**

Login with your credentials → Start editing!

- **Hero Tab**: Change your name, subtitle, description
- **About Tab**: Edit your philosophy, approach, expertise
- **Contact Tab**: Update email and modal text
- **Projects Tab**: Add/edit/delete projects
- **Icons Tab**: Browse 25+ available icons

## 📝 What You Can Edit

### Hero Section
- Title (supports line breaks with `\n`)
- Subtitle
- Main description

### About Modal
- Title & subtitle
- Philosophy statement
- Approach description
- Current work
- Expertise list (one per line)

### Contact Modal
- Title & subtitle
- Email address

### Projects
Each project includes:
- ✅ Project number (01, 02, etc.)
- ✅ Title & category
- ✅ Year
- ✅ Short description (for list view)
- ✅ Full description (for detail view)
- ✅ Icon selection (from library)
- ✅ Technologies list
- ✅ Features list
- ✅ Status, timeline, role
- ✅ Multiple screenshots with captions

## 🎨 Icon Library

25+ pre-loaded icons in categories:
- Analytics (circle_analytics, chart_line, etc.)
- Development (code_brackets, terminal, etc.)
- 3D (cube_3d, layers, etc.)
- Data (database, data_layers, etc.)
- Mobile (mobile_device)
- Tools (tool_wrench, gear, etc.)
- Media (camera, play_arrow, etc.)
- AI (brain)
- Security (shield)
- And more!

## 🔄 Connect to Your Portfolio

Your existing `portfolio.html` or `portfolio.jsx` stays the same visually!

**Option 1: Use the integration script**
```html
<script src="api-integration.js"></script>
```

**Option 2: Fetch manually**
```javascript
const projects = await fetch('http://localhost:3001/api/projects')
  .then(r => r.json());
```

See `api-integration.js` for complete examples.

## 📊 API Endpoints

All content available via REST API:

```
GET /api/hero
GET /api/about
GET /api/contact
GET /api/projects
GET /api/icons
```

## 💾 Data Storage

Everything stored in `portfolio.db` SQLite file.

**Reset to defaults:**
```bash
rm portfolio.db
npm run init-db
```

**Backup your data:**
```bash
cp portfolio.db portfolio-backup.db
```

## 🎯 Pro Tips

1. **Use clear project numbers**: 01, 02, 03... (they control list order)
2. **Keep descriptions concise**: Short for list view, detailed for full view
3. **Choose descriptive icons**: Match icon to project type
4. **Add multiple screenshots**: Show different aspects of your work
5. **Use line breaks**: In hero title, use `\n` for multi-line (e.g., "Whittfield\nHolmes")

## 🔧 Troubleshooting

**Can't connect to admin?**
- Make sure server is running (`npm start`)
- Check `http://localhost:3001/api/health`

**Database errors?**
- Delete `portfolio.db` and run `npm run init-db`

**Port already in use?**
- Change PORT in `server.js` or set `PORT=3002 npm start`

## 📁 File Structure

```
portfolio-cms/
├── package.json          # Dependencies
├── server.js            # API server
├── init-db.js           # Database setup
├── README.md            # Full documentation
├── QUICKSTART.md        # This file
├── portfolio.db         # Your data (created on init)
└── public/
    ├── admin.html       # Admin interface
    ├── admin.js         # Admin logic
    └── api-integration.js  # Frontend integration
```

## 🚢 Deploy to Production

1. Set environment variables
2. Run with PM2 or similar
3. Set up reverse proxy (Nginx/Apache)
4. Backup `portfolio.db` regularly

See `README.md` for detailed deployment instructions.

## 💡 Support

- Full docs: See `README.md`
- API examples: See `api-integration.js`
- Database schema: See `init-db.js`

---

**Happy editing! 🎨**
