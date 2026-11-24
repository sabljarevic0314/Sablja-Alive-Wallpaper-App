// Prints the desktop window layout and every desktop icon (name + position). Read-only.
const nat = require('../src/native');
const d = nat.findDesktop();
console.log('desktop windows:', d);
if (d) {
  console.log('progman rect', nat.rectOf(d.progman), 'workerBehind rect', d.workerBehind && nat.rectOf(d.workerBehind), 'listview rect', d.listView && nat.rectOf(d.listView));
}
const r = nat.readIcons();
console.log('ok:', r.ok, 'hidden:', r.hidden, 'count:', r.icons.length, r.error || '');
for (const i of r.icons) console.log(JSON.stringify(i));
console.log('cursor', nat.cursor(), 'left', nat.leftDown());
