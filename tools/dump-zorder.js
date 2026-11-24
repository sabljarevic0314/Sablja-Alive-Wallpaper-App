// Lists the child windows of Progman in z-order (top -> bottom). Handy to debug wallpaper attach.
const koffi = require('koffi'); const u = koffi.load('user32.dll');
const FW = u.func('uint64_t __stdcall FindWindowW(str16 a,str16 b)');
const FE = u.func('uint64_t __stdcall FindWindowExW(uint64_t p,uint64_t a,str16 c,str16 t)');
const GC = u.func('int __stdcall GetClassNameW(uint64_t h, void*b,int m)');
const name = (h) => { const b = Buffer.alloc(512); const n = GC(h, b, 256); return b.toString('utf16le', 0, n * 2); };
const pm = Number(FW('Progman', null)); let h = 0;
for (let i = 0; i < 10; i++) {
  h = Number(FE(pm, h, null, null)); if (!h) break; console.log('child (top->bottom)', h, name(h));
  let k = 0; for (let j = 0; j < 6; j++) { k = Number(FE(h, k, null, null)); if (!k) break; console.log('    grandchild', k, name(k)); }
}
