const http = require('http');
const fs = require('fs');
const path = require('path');
const port = 8000;
const root = path.join(__dirname);

const server = http.createServer((req, res) => {
  let filePath = path.join(root, req.url === '/' ? '/index.html' : '.' + req.url);
  const ext = path.extname(filePath);
  const contentType = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.json': 'application/json', '.svg': 'image/svg+xml' }[ext] || 'text/plain';
  fs.readFile(filePath, (err, content) => {
    if (err) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
  });
});

server.listen(port, () => console.log('Server running on http://localhost:' + port));
