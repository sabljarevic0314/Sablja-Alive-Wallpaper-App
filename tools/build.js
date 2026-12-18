// Packages the app into dist/Sablja Alive Wallpaper-win32-x64/SabljaAliveWallpaper.exe
// so Task Manager shows "Sablja Alive Wallpaper" (not "Electron") and the process has its own icon.
const mod = require('@electron/packager');
const packager = typeof mod === 'function' ? mod : (mod.packager || mod.default);
const path = require('path');
require('./make-icon');
packager({
  dir: path.join(__dirname, '..'), out: path.join(__dirname, '..', 'dist'), name: 'Sablja Alive Wallpaper', executableName: 'SabljaAliveWallpaper',
  platform: 'win32', arch: 'x64', overwrite: true, prune: true, asar: false, icon: path.join(__dirname, '..', 'build', 'icon.ico'),
  appCopyright: 'Sablja', appVersion: require('../package.json').version,
  ignore: [/^\/dist($|\/)/, /^\/tools($|\/)/, /^\/\.claude($|\/)/, /^\/\.agents($|\/)/, /^\/(AGENTS|CLAUDE)\.md$/, /^\/README\.md$/, /^\/[^/]+\.bat$/, /^\/build($|\/)/, /^\/mockups($|\/)/],
  win32metadata: { CompanyName: 'Sablja', FileDescription: 'Sablja Alive Wallpaper', ProductName: 'Sablja Alive Wallpaper', InternalName: 'SabljaAliveWallpaper', OriginalFilename: 'SabljaAliveWallpaper.exe' }
}).then((p) => console.log('built:', p.join(', '))).catch((e) => { console.error(e); process.exit(1); });
