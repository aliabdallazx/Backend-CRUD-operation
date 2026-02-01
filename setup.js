const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up Node.js + Express CRUD Backend...\n');

// Create .env file from .env.example if it doesn't exist
if (!fs.existsSync('.env')) {
  if (fs.existsSync('.env.example')) {
    fs.copyFileSync('.env.example', '.env');
    console.log('✅ Created .env file from .env.example');
  } else {
    console.log('⚠️  .env.example not found, creating default .env file');
    const defaultEnv = `# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/crud_app
MONGODB_URI_TEST=mongodb://localhost:27017/crud_app_test

# JWT Configuration
JWT_SECRET=your_jwt_secret_key_here_change_in_production
JWT_EXPIRE=7d

# Client URL for CORS
CLIENT_URL=http://localhost:3000`;
    
    fs.writeFileSync('.env', defaultEnv);
    console.log('✅ Created default .env file');
  }
} else {
  console.log('✅ .env file already exists');
}

// Create logs directory
const logsDir = path.join(__dirname, 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir);
  console.log('✅ Created logs directory');
}

// Create postman directory
const postmanDir = path.join(__dirname, 'postman');
if (!fs.existsSync(postmanDir)) {
  fs.mkdirSync(postmanDir);
  console.log('✅ Created postman directory');
}

console.log('\n📦 Installing dependencies...');
console.log('Run: npm install');
console.log('\n🎯 Next steps:');
console.log('1. Update .env file with your configuration');
console.log('2. Install dependencies: npm install');
console.log('3. Start MongoDB: docker run -d -p 27017:27017 --name mongodb mongo:latest');
console.log('4. Run in development: npm run dev');
console.log('5. Test API endpoints with Postman');
console.log('\n✅ Setup complete!');