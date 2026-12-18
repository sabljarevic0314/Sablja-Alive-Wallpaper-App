// Tiny static server for browser testing the renderer.
//   http://localhost:5173/index.html?mode=aquarium   bare renderer with draggable fake icons
//   http://localhost:5173/tester/                   Test Lab (tools/tester): worlds, layouts, screen sizes, error log, smoke test
// `node tools/serve-preview.js --open` also opens the Test Lab in the default browser.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const roots = { '/tester/': path.join(__dirname, 'tester'), '/': path.join(__dirname, '..', 'src', 'renderer') };
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' };

function handler(req, res) {
  let url = decodeURIComponent(req.url.split('?')[0]);
  if (url === '/tester') { res.writeHead(302, { Location: '/tester/' }); return res.end(); }
  const prefix = url.startsWith('/tester/') ? '/tester/' : '/';
  const root = roots[prefix];
  let rel = url.slice(prefix.length) || 'index.html';
  const p = path.join(root, rel);
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end('nope'); }
  res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(p).pipe(res);
}

// start(port, host) -> Promise<{server, port}>. port 0 = any free port; no host = all interfaces.
function start(port = 5173, host) {
  return new Promise((resolve, reject) => {
    const server = http.createServer(handler);
    server.once('error', reject);
    server.listen(port, host, () => resolve({ server, port: server.address().port }));
  });
}
module.exports = { start };

if (require.main === module) {
  const portArg = process.argv.find((a) => a.startsWith('--port='));
  start(portArg ? Number(portArg.split('=')[1]) : 5173).then(({ port }) => {
    const lab = `http://localhost:${port}/tester/`;
    console.log(`preview on http://localhost:${port}/index.html?mode=aquarium`);
    console.log(`Test Lab on ${lab}`);
    if (process.argv.includes('--open')) require('child_process').exec(`start "" "${lab}"`);
  }).catch((e) => {
    if (e.code === 'EADDRINUSE') {
      const p = portArg ? portArg.split('=')[1] : 5173;
      console.log(`Port ${p} is already in use - the server is probably running already. Test Lab: http://localhost:${p}/tester/`);
      if (process.argv.includes('--open')) require('child_process').exec(`start "" "http://localhost:${p}/tester/"`);
    } else { console.error(e); process.exit(1); }
  });
}
