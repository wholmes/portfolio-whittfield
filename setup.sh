#!/bin/bash

echo "🎨 Portfolio CMS Setup"
echo "======================"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js found: $(node --version)"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✅ Dependencies installed"
echo ""

# Initialize database
echo "🗄️  Initializing database..."
node init-db.js

if [ $? -ne 0 ]; then
    echo "❌ Failed to initialize database"
    exit 1
fi

echo "✅ Database initialized"
echo ""

# Success message
echo "🎉 Setup complete!"
echo ""
echo "To start the server:"
echo "  npm start"
echo ""
echo "Then visit:"
echo "  📊 Admin Panel: http://localhost:3001/admin.html"
echo "  🌐 Portfolio: http://localhost:3001/portfolio.html"
echo "  📡 API: http://localhost:3001/api"
echo ""
echo "For development with auto-reload:"
echo "  npm run dev"
echo ""
