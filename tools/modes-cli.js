// Small helper for Test Wallpaper.bat - avoids quoting/escaping issues in cmd/PowerShell.
'use strict';
const MODES = require('../src/modes-meta');
const [action, id] = process.argv.slice(2);

if (action === 'list') {
  for (const m of MODES) console.log('  ' + m.id.padEnd(11) + ' ' + m.name);
} else if (action === 'check') {
  if (!MODES.some((m) => m.id === id)) {
    console.error('Unknown world: ' + id);
    process.exit(1);
  }
}
