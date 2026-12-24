// Writes installer/THIRD-PARTY-NOTICES.txt: the license texts of everything inside the exe.
//   node tools/notices.js     (needs cargo, and the Electron build in ../dist for the texts of V8, Skia and their parts)
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const root = path.join(__dirname, '..');
const cargo = (...a) => execFileSync('cargo', a, { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] });
const T = 'x86_64-pc-windows-msvc';
const texts = new Map(); // license text -> names
const add = (name, text) => {
  text = text.replace(/\r/g, '').replace(/[ \t]+$/gm, '').trim();
  if (!texts.has(text)) texts.set(text, []);
  if (!texts.get(text).includes(name)) texts.get(text).push(name);
};

// V8, Skia and the C/C++ libraries inside them: same texts as in Chromium's credits
const html = fs.readFileSync(path.join(root, '..', 'dist', 'Sablja Alive Wallpaper-win32-x64', 'LICENSES.chromium.html'), 'utf8');
const un = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;|&#34;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&');
const WANT = ['V8 JavaScript Engine', 'V8 fork of fdlibm', 'Skia', 'Abseil', 'dragonbox', 'fast_float', 'FP16', 'FXDiv', 'Highway: C++ library for SIMD', 'icu', 'inspector protocol',
  'libcxx', 'libcxxabi', 'llvm-libc', 'libjpeg-turbo', 'simdutf unicode transcoder', 'zlib', 'Expat XML Parser', 'FreeType', 'harfbuzz',
  'Wuffs (Wrangling Untrusted File Formats Safely)', 'Microsoft Edge WebView2 SDK', 'SPIRV-Headers', 'SPIRV-Tools'];
const got = new Set();
for (const block of html.split('<div class="product">').slice(1)) {
  const n = un((block.match(/<span class="title">([^<]*)/) || [])[1] || ''), t = block.match(/<pre>([\s\S]*?)<\/pre>/);
  if (t && WANT.includes(n)) { got.add(n); add(n, un(t[1])); }
}
const missing = WANT.filter((n) => !got.has(n));
if (missing.length) throw new Error('not in the Chromium credits: ' + missing.join(', '));

// Rust crates that end up in the exe. A few ship no license file; their copyright lines are from their repositories.
const mit = (line) => `MIT License

${line}

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`;
const HOLDERS = JSON.parse(fs.readFileSync(path.join(__dirname, 'notices-holders.json'), 'utf8'));
const used = new Set(cargo('tree', '-e', 'normal', '--prefix', 'none', '--target', T).split(/\r?\n/).filter(Boolean).map((l) => l.split(' ').slice(0, 2).join(' ').replace(' v', ' ')));
for (const p of JSON.parse(cargo('metadata', '--format-version', '1', '--filter-platform', T)).packages) {
  const name = `${p.name} ${p.version}`;
  if (!used.has(name) || p.name === 'sablja-alive-wallpaper') continue;
  const dir = path.dirname(p.manifest_path);
  let f = fs.readdirSync(dir).filter((n) => /^(licen[sc]e|copying|notice)/i.test(n));
  const pick = f.filter((n) => /mit|unicode/i.test(n));
  if (pick.length) f = pick; // dual licensed: MIT
  if (f.length) for (const n of f) add(name, fs.readFileSync(path.join(dir, n), 'utf8'));
  else if (HOLDERS[p.name]) add(name, mit(HOLDERS[p.name]));
  else throw new Error('no license text for ' + name);
}
add('Rust standard library', mit('Copyright (c) The Rust Project Contributors'));

let out = 'Sablja Alive Wallpaper - third-party notices\n\nThe app contains the components below. Each stays under its own license.\n';
out += 'msvcp140.dll, vcruntime140.dll and vcruntime140_1.dll are Microsoft Visual C++ runtime files, (c) Microsoft Corporation.\n';
for (const [t, n] of texts) out += `\n${'='.repeat(78)}\n${n.join('\n')}\n${'-'.repeat(78)}\n\n${t}\n`;
fs.writeFileSync(path.join(root, 'installer', 'THIRD-PARTY-NOTICES.txt'), out.replace(/\n/g, '\r\n'));
console.log(`${texts.size} license texts, ${Math.round(out.length / 1024)} KB`);
