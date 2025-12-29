# Portfolio CMS

A full-stack portfolio website with SQLite database backend and admin CMS interface.

## Features

- ✅ SQLite database for content storage
- ✅ RESTful API with Express.js
- ✅ Admin interface for content management
- ✅ Update Hero, About, Contact, and Projects
- ✅ 25+ pre-loaded icons for projects
- ✅ Drag-and-drop project ordering (coming soon)
- ✅ All original design preserved

## Installation

### Prerequisites
- Node.js 16+ and npm installed
- **No C++ compiler needed!** (Uses pure JavaScript SQLite)

### Setup

1. **Install dependencies**
```bash
npm install
```

2. **Initialize the database**
```bash
npm run init-db
```

This creates `portfolio.db` and populates it with default content.

3. **Start the server**
```bash
npm start
```

Or for development with auto-reload:
```bash
npm run dev
```

The server will start on `http://localhost:3001`

## Usage

### Admin Interface

Access the admin panel at: **http://localhost:3001/admin**

#### Sections:

1. **Hero** - Edit main title, subtitle, and description
2. **About** - Edit about modal content (philosophy, approach, expertise list)
3. **Contact** - Edit contact modal title, subtitle, and email
4. **Projects** - Add, edit, delete projects with:
   - Project number, title, category, year
   - Short and full descriptions
   - Icon selection from library
   - Technologies list
   - Features list
   - Screenshots with captions
   - Status, timeline, role
5. **Icons** - View available icon library (25+ icons)

### Public Portfolio

Your portfolio site will fetch all content from the API at runtime.

To integrate with your existing `portfolio.html` or `portfolio.jsx`:

```javascript
// Fetch all content
const hero = await fetch('http://localhost:3001/api/hero').then(r => r.json());
const about = await fetch('http://localhost:3001/api/about').then(r => r.json());
const contact = await fetch('http://localhost:3001/api/contact').then(r => r.json());
const projects = await fetch('http://localhost:3001/api/projects').then(r => r.json());
const icons = await fetch('http://localhost:3001/api/icons').then(r => r.json());
```

## API Endpoints

### Hero
- `GET /api/hero` - Get hero content
- `PUT /api/hero` - Update hero content

### About
- `GET /api/about` - Get about content
- `PUT /api/about` - Update about content

### Contact
- `GET /api/contact` - Get contact content
- `PUT /api/contact` - Update contact content

### Projects
- `GET /api/projects` - Get all projects
- `GET /api/projects/:id` - Get single project
- `POST /api/projects` - Create new project
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

### Icons
- `GET /api/icons` - Get all icons
- `GET /api/icons/:name` - Get single icon by name

## Database Schema

### Tables
- `hero` - Hero section content
- `about` - About modal content
- `contact` - Contact modal content
- `projects` - Project data
- `project_screenshots` - Project screenshots (linked to projects)
- `icons` - Icon library

## Icon Library

25+ icons included in categories:
- Analytics
- Mobile
- Data
- 3D
- Tools
- Media
- Development
- Infrastructure
- Security
- AI
- And more...

Each project can be assigned one icon from the library.

## Data Persistence

All content is stored in `portfolio.db` SQLite database file. This file persists between server restarts, so your changes are permanent.

To reset to defaults:
```bash
# Delete database and reinitialize
rm portfolio.db
npm run init-db
```

## Production Deployment

For production:

1. Set `NODE_ENV=production`
2. Configure CORS for your domain in `server.js`
3. Use a process manager like PM2:
   ```bash
   npm install -g pm2
   pm2 start server.js --name portfolio-cms
   ```
4. Set up reverse proxy with Nginx/Apache
5. Backup `portfolio.db` regularly

## Troubleshooting

**Database errors**: Delete `portfolio.db` and run `npm run init-db`

**Port in use**: Change PORT in `server.js` or set `PORT=3002 npm start`

**CORS errors**: Update CORS configuration in `server.js` for your domain

## File Structure

```
portfolio-cms/
├── server.js           # Express server & API
├── init-db.js          # Database initialization
├── package.json        # Dependencies
├── portfolio.db        # SQLite database (created on init)
└── public/
    ├── admin.html      # Admin interface
    └── admin.js        # Admin functionality
```

## License

MIT
