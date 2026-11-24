// Compiles installer/setup.iss -> dist/SabljaAliveWallpaper-Setup.exe (run `npm run build` first). Needs Inno Setup 6.
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const cands = [path.join(process.env.LOCALAPPDATA || '', 'Programs', 'Inno Setup 6', 'ISCC.exe'), path.join(process.env['ProgramFiles(x86)'] || '', 'Inno Setup 6', 'ISCC.exe')];
const iscc = cands.find((p) => fs.existsSync(p));
if (!iscc) { console.error('Inno Setup 6 not found'); process.exit(1); }
const r = spawnSync(iscc, ['/Qp', `/DAppVersion=${require('../package.json').version}`, path.join(__dirname, '..', 'installer', 'setup.iss')], { stdio: 'inherit' });
process.exit(r.status || 0);
