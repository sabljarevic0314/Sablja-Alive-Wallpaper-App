// Copies the app icon (assets/icon.ico, made from the Sablja artwork) to build/icon.ico for the packager + installer.
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, '..', 'assets', 'icon.ico'), dst = path.join(__dirname, '..', 'build', 'icon.ico');
fs.mkdirSync(path.dirname(dst), { recursive: true });
fs.copyFileSync(src, dst);
console.log('wrote build/icon.ico from assets/icon.ico');
