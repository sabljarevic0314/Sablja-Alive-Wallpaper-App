// Tiny static server for browser testing the renderer: http://localhost:5173/index.html?mode=islands
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', 'src', 'renderer');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(req.url.split('?')[0]).replace(/^\/$/, '/index.html'));
  if (!p.startsWith(root) || !fs.existsSync(p)) { res.writeHead(404); return res.end('nope'); }
  res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(p).pipe(res);
}).listen(5173, () => console.log('preview on http://localhost:5173/index.html?mode=islands'));
