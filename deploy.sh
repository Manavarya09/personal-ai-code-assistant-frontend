#!/bin/bash

# AI Code Assistant - Frontend Deployment Script
echo "🚀 Deploying AI Code Assistant Frontend..."

# Navigate to the frontend directory
cd "$(dirname "$0")"

# Check if we're in the right directory
if [ ! -f "package.json" ] || [ ! -d "src" ]; then
    echo "❌ Error: Please run this script from the frontend directory"
    exit 1
fi

# Install dependencies
echo "Installing dependencies..."
npm install

# Create .env.production file with the backend API URL
# This assumes your backend is deployed at a specific URL
# Replace this with your actual backend URL in production
if [ ! -f ".env.production" ]; then
    echo "Creating production environment configuration..."
    echo "# Backend API URL for production" > .env.production
    echo "NEXT_PUBLIC_BACKEND_URL=https://your-backend-domain.com" >> .env.production
    echo "⚠️ Please edit .env.production with your actual backend URL"
fi

# Build the application
echo "Building the application..."
npm run build

# Start the production server
echo "Starting frontend in production mode..."
npm run start

# Note: For actual production deployment, consider:
# 1. Using a process manager like PM2
# 2. Setting up a reverse proxy with Nginx/Apache
# 3. Or deploying to a platform like Vercel for Next.js apps
