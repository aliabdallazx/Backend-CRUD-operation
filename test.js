const http = require('http');

// Test if server is responding
const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/health',
  method: 'GET',
  timeout: 3000
};

const req = http.request(options, (res) => {
  console.log(`✅ Server responded with status: ${res.statusCode}`);
  process.exit(0);
});

req.on('error', (err) => {
  console.log(`❌ Server not responding: ${err.message}`);
  console.log('Starting server...');
  
  // Start the server
  const { spawn } = require('child_process');
  const server = spawn('node', ['server.js'], {
    stdio: 'inherit',
    detached: true
  });
  
  console.log('✅ Server started in background');
  console.log('Open http://localhost:5000 in your browser');
  process.exit(0);
});

req.on('timeout', () => {
  console.log('❌ Connection timeout');
  req.destroy();
});

req.end();
