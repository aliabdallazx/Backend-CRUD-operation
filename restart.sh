#!/bin/bash

echo "🔄 Restarting Full-Stack Application..."

# Kill any existing processes
echo "🛑 Stopping existing servers..."
pkill -f "node server.js" 2>/dev/null || true
pkill -f "nodemon" 2>/dev/null || true

# Wait a moment
sleep 2

# Check if port is free
if lsof -i:5000 > /dev/null; then
    echo "⚠️  Port 5000 is still in use. Trying to free it..."
    fuser -k 5000/tcp 2>/dev/null || true
    sleep 2
fi

# Start the server
echo "🚀 Starting server..."
node server.js &

# Give server time to start
sleep 3

# Test the server
echo "🧪 Testing server..."
curl -s http://localhost:5000/api/health > /dev/null

if [ $? -eq 0 ]; then
    echo "✅ Server is running!"
    echo ""
    echo "🌐 Open in browser: http://localhost:5000"
    echo "📚 API: http://localhost:5000/api"
    echo "🏥 Health: http://localhost:5000/api/health"
    echo ""
    echo "💡 Press Ctrl+C to stop the server"
    
    # Keep script running
    wait
else
    echo "❌ Server failed to start"
    echo "Check the error messages above"
    exit 1
fi
