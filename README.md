# Portfolio CMS

A full-stack portfolio website with a content management system. Built with Express.js, SQLite/PostgreSQL, and a modern admin interface for managing your portfolio content.

## ✨ Features

- 🎨 **Complete CMS Interface** - Manage all portfolio content through a web-based admin panel
- 📝 **Content Management** - Edit Hero, About, Contact sections and Projects
- 🖼️ **Project Management** - Add projects with screenshots, technologies, features, and more
- 🎯 **Icon Library** - 25+ pre-built SVG icons for projects
- 🔄 **Drag & Drop Ordering** - Reorder projects with intuitive drag-and-drop
- 🔐 **Authentication** - Secure admin login with JWT tokens
- 📦 **Multiple Database Support** - SQLite for local development, PostgreSQL for production
- ☁️ **Cloud Storage** - Optional AWS S3 integration for file uploads
- 🚀 **Vercel Ready** - Pre-configured for easy deployment to Vercel
- 🎨 **Customizable** - Fully customizable to match your brand

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- (Optional) PostgreSQL database for production

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/portfolio-cms.git
   cd portfolio-cms
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables** (optional for local development)
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your configuration
   ```

4. **Initialize the database**
   ```bash
   npm run init-db
   ```
   This creates `portfolio.db` and populates it with example content.

5. **Create an admin user**
   ```bash
   npm run create-admin
   ```
   Follow the prompts to create your admin account.

6. **Start the server**
   ```bash
   npm start
   ```
   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

7. **Access the admin panel**
   - Admin: http://localhost:3001/admin
   - Portfolio: http://localhost:3001/portfolio

## 📖 Usage

### Admin Interface

The admin interface provides a clean, intuitive way to manage your portfolio:

- **Hero Section** - Edit your main title, subtitle, and description
- **About Section** - Manage your about modal with philosophy, approach, and expertise
- **Contact Section** - Update contact information and email
- **Projects** - Full CRUD operations for projects:
  - Project details (title, category, year, description)
  - Icon selection from library
  - Technologies and features lists
  - Screenshots with captions
  - Drag-and-drop reordering
- **Icons** - Browse and preview available icons

### API Integration

Your portfolio frontend can fetch content from the REST API:

```javascript
// Fetch all content
const hero = await fetch('http://localhost:3001/api/hero').then(r => r.json());
const about = await fetch('http://localhost:3001/api/about').then(r => r.json());
const contact = await fetch('http://localhost:3001/api/contact').then(r => r.json());
const projects = await fetch('http://localhost:3001/api/projects').then(r => r.json());
const icons = await fetch('http://localhost:3001/api/icons').then(r => r.json());
```

## 🔌 API Endpoints

### Authentication
- `POST /api/login` - Login with username and password
- `POST /api/logout` - Logout current session
- `GET /api/check-auth` - Check authentication status

### Content
- `GET /api/hero` - Get hero content
- `PUT /api/hero` - Update hero content (requires auth)
- `GET /api/about` - Get about content
- `PUT /api/about` - Update about content (requires auth)
- `GET /api/contact` - Get contact content
- `PUT /api/contact` - Update contact content (requires auth)

### Projects
- `GET /api/projects` - Get all projects (ordered by display_order)
- `GET /api/projects/:id` - Get single project
- `POST /api/projects` - Create new project (requires auth)
- `PUT /api/projects/:id` - Update project (requires auth)
- `DELETE /api/projects/:id` - Delete project (requires auth)
- `PUT /api/projects/reorder` - Reorder projects (requires auth)

### Icons
- `GET /api/icons` - Get all icons
- `GET /api/icons/:name` - Get single icon by name

### Utilities
- `POST /api/upload` - Upload file (requires auth)
- `GET /api/health` - Health check endpoint

## 🗄️ Database

### SQLite (Default)

The default setup uses SQLite for local development. The database file (`portfolio.db`) is created automatically when you run `npm run init-db`.

**Schema:**
- `users` - Admin user accounts
- `hero` - Hero section content
- `about` - About section content
- `contact` - Contact section content
- `projects` - Project data
- `project_screenshots` - Project screenshots
- `icons` - Icon library

### PostgreSQL (Production)

For production deployments, especially on Vercel, use PostgreSQL:

1. Set `POSTGRES_URL` in your environment variables
2. Initialize the database:
   ```bash
   npm run init-db:postgres
   ```
3. Create admin user:
   ```bash
   npm run create-admin:postgres
   ```

## 🔧 Configuration

### Environment Variables

See `.env.example` for all available configuration options:

- `POSTGRES_URL` - PostgreSQL connection string (for production)
- `DATABASE_URL` - Alternative database URL
- `JWT_SECRET` - Secret key for JWT tokens (required in production)
- `SESSION_SECRET` - Session secret (falls back to JWT_SECRET)
- `S3_BUCKET_NAME` - AWS S3 bucket for file uploads (optional)
- `AWS_REGION` - AWS region
- `AWS_ACCESS_KEY_ID` - AWS access key
- `AWS_SECRET_ACCESS_KEY` - AWS secret key
- `S3_BASE_URL` - Base URL for S3 files
- `PORT` - Server port (default: 3001)
- `NODE_ENV` - Environment (development/production)

### File Uploads

By default, files are stored locally in `public/uploads/`. For production, configure AWS S3:

1. Set up an S3 bucket
2. Configure AWS credentials in `.env.local`
3. Files will automatically upload to S3 when configured

## 🚀 Deployment

### Vercel (Recommended)

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Deploy**
   ```bash
   vercel
   ```

3. **Set environment variables**
   ```bash
   vercel env add POSTGRES_URL
   vercel env add JWT_SECRET
   # ... add other required variables
   ```

4. **Initialize database**
   ```bash
   vercel env pull .env.local
   npm run init-db:postgres
   npm run create-admin:postgres
   ```

See `VERCEL-DEPLOY.md` for detailed deployment instructions.

### Other Platforms

The application can be deployed to any Node.js hosting platform:

- **Heroku** - Use PostgreSQL addon
- **Railway** - Built-in PostgreSQL support
- **DigitalOcean** - App Platform or Droplet
- **AWS** - EC2, ECS, or Lambda
- **Self-hosted** - VPS with PM2

## 🛠️ Development

### Project Structure

```
portfolio-cms/
├── api/                 # API route handlers
│   ├── about.js
│   ├── contact.js
│   ├── hero.js
│   ├── login.js
│   ├── projects/
│   └── upload.js
├── lib/                 # Shared utilities
│   ├── auth.js         # Authentication helpers
│   └── db.js           # Database connection
├── public/             # Static files and frontend
│   ├── admin.html      # Admin interface
│   ├── admin.js        # Admin functionality
│   ├── index.html      # Landing page
│   ├── login.html      # Login page
│   ├── portfolio.html  # Portfolio page
│   └── uploads/        # Uploaded files
├── scripts/            # Utility scripts
│   ├── init-postgres.js
│   └── create-admin-postgres.js
├── server.js           # Express server
├── init-db.js          # SQLite initialization
├── create-admin.js     # Admin user creation
└── package.json
```

### Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm run init-db` - Initialize SQLite database
- `npm run init-db:postgres` - Initialize PostgreSQL database
- `npm run create-admin` - Create admin user (SQLite)
- `npm run create-admin:postgres` - Create admin user (PostgreSQL)

## 🤝 Contributing

Contributions are welcome! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with [Express.js](https://expressjs.com/)
- Database: [SQL.js](https://sql.js.org/) and [PostgreSQL](https://www.postgresql.org/)
- Icons: Custom SVG icon library
- Authentication: [JWT](https://jwt.io/) and [bcryptjs](https://www.npmjs.com/package/bcryptjs)

## 📚 Additional Documentation

- [INSTALL.md](INSTALL.md) - Detailed installation guide
- [USAGE.md](USAGE.md) - Usage documentation
- [VERCEL-DEPLOY.md](VERCEL-DEPLOY.md) - Vercel deployment guide
- [S3-SETUP.md](S3-SETUP.md) - AWS S3 configuration
- [AUTHENTICATION.md](AUTHENTICATION.md) - Authentication details

## 🐛 Troubleshooting

**Database errors**: Delete `portfolio.db` and run `npm run init-db`

**Port in use**: Set `PORT=3002 npm start` or change in `server.js`

**CORS errors**: Update CORS configuration in `server.js` for your domain

**Authentication issues**: Ensure `JWT_SECRET` is set in production

**File upload issues**: Check S3 configuration or ensure `public/uploads/` directory exists

## 💬 Support

If you encounter any issues or have questions:

1. Check the [documentation](docs/)
2. Search [existing issues](https://github.com/yourusername/portfolio-cms/issues)
3. Create a [new issue](https://github.com/yourusername/portfolio-cms/issues/new)

---

Made with ❤️ for developers who want to showcase their work beautifully.
