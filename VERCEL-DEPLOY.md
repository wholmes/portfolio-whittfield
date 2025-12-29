# Deploying Portfolio CMS to Vercel

This guide walks you through deploying the Portfolio CMS to Vercel with a PostgreSQL database.

## Prerequisites

- [Vercel CLI](https://vercel.com/docs/cli) installed (`npm i -g vercel`)
- A Vercel account
- Node.js 18+

## Quick Deploy

### 1. Install Dependencies

```bash
npm install
```

### 2. Link to Vercel

```bash
vercel link
```

Follow the prompts to create a new project or link to an existing one.

### 3. Add Vercel Postgres Database

Go to [Vercel Dashboard](https://vercel.com/dashboard) → Your Project → Storage → Create Database → Postgres

Or use the CLI:
```bash
vercel storage add postgres
```

This will automatically add the `POSTGRES_URL` environment variable.

### 4. Add Environment Variables

Add these environment variables in Vercel Dashboard → Project → Settings → Environment Variables:

| Variable | Description | Example |
|----------|-------------|---------|
| `JWT_SECRET` | Secret key for JWT tokens (generate a random 32+ char string) | `your-super-secret-random-string-here-32chars` |
| `POSTGRES_URL` | (Auto-added by Vercel Postgres) | — |

Generate a secure JWT secret:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 5. Initialize the Database

Pull environment variables locally:
```bash
vercel env pull .env.local
```

Initialize the PostgreSQL database:
```bash
source .env.local && npm run init-db:postgres
```

Create an admin user:
```bash
source .env.local && npm run create-admin:postgres
```
Or with arguments:
```bash
source .env.local && node scripts/create-admin-postgres.js yourusername yourpassword
```

### 6. Deploy

```bash
vercel deploy --prod
```

## Project Structure for Vercel

```
portfolio-cms/
├── api/                    # Serverless API functions
│   ├── login.js
│   ├── check-auth.js
│   ├── hero.js
│   ├── about.js
│   ├── contact.js
│   ├── icons.js
│   ├── health.js
│   └── projects/
│       ├── index.js        # GET/POST /api/projects
│       ├── [id].js         # GET/PUT/DELETE /api/projects/:id
│       └── reorder.js      # PUT /api/projects/reorder
├── lib/                    # Shared utilities
│   ├── db.js               # Database connection
│   └── auth.js             # JWT authentication
├── public/                 # Static files (served directly)
│   ├── index.html
│   ├── admin.html
│   ├── login.html
│   ├── portfolio.html
│   └── *.js
├── scripts/                # Setup scripts
│   ├── init-postgres.js
│   └── create-admin-postgres.js
├── vercel.json             # Vercel configuration
└── package.json
```

## API Endpoints

All API endpoints are available at `/api/*`:

### Public Endpoints
- `GET /api/hero` - Get hero section content
- `GET /api/about` - Get about section content
- `GET /api/contact` - Get contact section content
- `GET /api/icons` - Get all icons
- `GET /api/projects` - Get all projects
- `GET /api/projects/:id` - Get single project
- `GET /api/health` - Health check

### Protected Endpoints (Require JWT)
- `POST /api/login` - Login and get JWT token
- `GET /api/check-auth` - Verify authentication
- `PUT /api/hero` - Update hero content
- `PUT /api/about` - Update about content
- `PUT /api/contact` - Update contact content
- `POST /api/projects` - Create new project
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project
- `PUT /api/projects/reorder` - Reorder projects

## Authentication

The Vercel deployment uses JWT (JSON Web Tokens) instead of server-side sessions:

1. User logs in at `/login`
2. Server returns a JWT token
3. Token is stored in `localStorage`
4. All authenticated requests include `Authorization: Bearer <token>` header
5. Token expires after 24 hours

## Migrating from Local SQLite

If you have existing data in your local SQLite database:

1. Export data from SQLite (you can create a custom migration script)
2. Run the postgres init script to create tables
3. Import your data into Postgres

## Troubleshooting

### Database Connection Issues
- Ensure `POSTGRES_URL` is set correctly
- Run `vercel env pull` to get the latest environment variables
- Check Vercel Dashboard → Storage for database status

### Authentication Issues
- Ensure `JWT_SECRET` is set in environment variables
- Clear `localStorage` in browser and try logging in again
- Check browser console for errors

### API 500 Errors
- Check Vercel function logs: `vercel logs`
- Ensure all database tables are created
- Verify environment variables are set for production

## Local Development

For local development, you can still use the Express server with SQLite:

```bash
npm run dev
```

This uses `server.js` with the local SQLite database.

To test with Vercel's PostgreSQL locally:
```bash
vercel env pull .env.local
vercel dev
```

## Cost Considerations

- **Vercel Free Tier**: Includes Postgres database with limits
- **Function Invocations**: Each API call uses a serverless function
- **Database Storage**: Check Vercel pricing for storage limits

For high-traffic sites, consider upgrading to Vercel Pro or using an external database provider.

