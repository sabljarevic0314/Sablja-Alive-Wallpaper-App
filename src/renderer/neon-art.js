// Neon City art: flying vehicles, street citizens and shopfronts. Everything here is drawn once into offscreen
// sprites or the cached tower layer by modes/neon.js - nothing runs per frame.
'use strict';
const NeonArt = (function () {
const TAU = Math.PI * 2;
const lin = (g, x0, y0, x1, y1, stops) => { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => gr.addColorStop(i / (stops.length - 1), c)); return gr; };
const rad = (g, x, y, r, rgb, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); };
// path from a compact string: "M x y L x y Q cx cy x y C ... Z"
const P = (d) => new Path2D(d);
const fill = (g, d, f) => { g.fillStyle = f; g.fill(P(d)); };
const line = (g, d, c, w = 1) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(P(d)); };
const tube = (g, d, rgb, w = 1.4) => { line(g, d, `rgba(${rgb},.18)`, w * 5); line(g, d, `rgba(${rgb},.45)`, w * 2.4); line(g, d, `rgb(${rgb})`, w); };
const rr = (g, x, y, w, h, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const dot = (g, x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const oval = (g, x, y, rx, ry, f, a = 0) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, TAU); g.fill(); };
const CY = '0,229,255', MG = '255,43,214', YL = '255,214,64', GR = '120,255,110', RD = '255,48,80', VI = '180,120,255', WH = '255,246,216', OR = '255,140,60';

// shaded hull: dark gradient body, sky rim on top, city bounce light underneath
function hull(g, d, top, mid, low, bounce) {
  const p = P(d);
  g.fillStyle = lin(g, 0, -18, 0, 14, [top, mid, low]); g.fill(p);
  g.save(); g.clip(p);
  g.strokeStyle = 'rgba(255,205,235,.7)'; g.lineWidth = 2.2; g.translate(0, 1.2); g.stroke(p); g.translate(0, -1.2);
  g.strokeStyle = `rgba(${bounce},.75)`; g.lineWidth = 2.4; g.translate(0, -1.4); g.stroke(p); g.translate(0, 1.4);
  g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(-90, -4, 180, 2);
  g.restore();
}
function glass(g, d, tint = '90,200,255') {
  const p = P(d); g.fillStyle = lin(g, -10, -22, 14, 0, [`rgba(${tint},.95)`, 'rgba(40,40,100,.95)', `rgba(${MG},.75)`]); g.fill(p);
  g.save(); g.clip(p); g.fillStyle = 'rgba(255,255,255,.38)'; g.beginPath(); g.moveTo(2, -30); g.lineTo(9, -30); g.lineTo(-6, 8); g.lineTo(-13, 8); g.fill(); g.restore();
  g.strokeStyle = '#0b0918'; g.lineWidth = 1; g.stroke(p);
}
const thruster = (g, x, y, rgb, w = 7) => { oval(g, x, y, w, 2.6, '#0b0918'); oval(g, x, y + 1, w - 2, 1.5, `rgb(${rgb})`); rad(g, x, y + 7, w * 2.4, rgb, 0.55); };
const lamps = (g, nose, ny, tail, ty) => { rad(g, nose + 10, ny, 22, WH, 0.4); oval(g, nose, ny, 2.6, 1.6, '#fffbe6'); rad(g, tail, ty, 11, RD, 0.75); rr(g, tail - 1.5, ty - 2, 3.5, 4, 1, '#ff5a6e'); };
const seams = (g, ds) => ds.forEach((d) => { line(g, d, 'rgba(0,0,0,.45)', 0.8); });
const txt = (g, s, x, y, size, col, font = Text.font, max) => { const own = s; s = Sign(s); g.font = `800 ${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; if (s !== own && !max) max = g.measureText(own).width * 1.15; g.save(); g.translate(x, y); if (g.getTransform().a < 0) g.scale(-1, 1); g.fillText(s, 0, 0, max); g.restore(); };

const VEH = [
  { name: 'Spinner coupe', len: 88, draw(g) {
    thruster(g, -24, 10, CY, 9); thruster(g, 22, 10, CY, 7);
    hull(g, 'M-40 2 L-34 -7 L-14 -9 Q0 -10 14 -8 L38 -1 Q46 2 40 6 L26 9 L-34 9 Q-42 8 -40 2 Z', '#5a4e8c', '#2c2650', '#15122c', CY);
    glass(g, 'M-12 -8 Q-4 -20 10 -19 Q22 -16 28 -5 Q8 -8 -12 -8 Z'); line(g, 'M6 -19 L9 -7', '#0b0918', 1.4);
    rr(g, -36, -1, 20, 9, 4, '#1d1938'); rr(g, -34, 0, 16, 2, 1, '#6a5ea0'); dot(g, -36, 3.5, 3, '#0a0816'); rad(g, -40, 3.5, 9, CY, 0.8);
    seams(g, ['M-12 -8 L-14 8', 'M16 -8 L20 7']); tube(g, 'M-14 4 L34 3', MG, 1); lamps(g, 41, 2, -40, -4);
  } },
  { name: 'Sky taxi', len: 92, draw(g) {
    thruster(g, -26, 11, YL, 8); thruster(g, 24, 11, YL, 8);
    hull(g, 'M-42 0 Q-42 -8 -32 -9 L-20 -10 L26 -10 Q40 -8 45 -1 Q47 8 36 10 L-34 10 Q-44 9 -42 0 Z', '#ffe27a', '#d39a1e', '#6a3a1c', OR);
    glass(g, 'M-24 -10 Q-18 -22 -2 -22 L10 -22 Q22 -20 28 -10 Z'); line(g, 'M-3 -22 L-3 -10 M12 -21 L15 -10', '#7a4a14', 2.4);
    for (let i = 0; i < 18; i++) rr(g, -36 + i * 4, i % 2 ? -2 : 1, 4, 3, 0, '#1a1228');
    rr(g, -9, -30, 20, 8, 2, '#150f26'); txt(g, 'TAXI', 1, -26, 7, '#fff2a8'); rad(g, 1, -26, 18, YL, 0.5);
    seams(g, ['M-20 -9 L-21 9', 'M14 -9 L16 9']); lamps(g, 43, 3, -41, -2);
  } },
  { name: 'Container hauler', len: 150, draw(g) {
    for (const x of [-58, -22, 16, 52]) thruster(g, x, 15, OR, 8);
    rr(g, -74, 6, 128, 8, 2, lin(g, 0, 6, 0, 14, ['#4a4470', '#16122a']));
    const box = (x, w, a, b, label) => { rr(g, x, -22, w, 29, 2, lin(g, 0, -22, 0, 7, [a, b])); for (let k = x + 4; k < x + w - 2; k += 5) { line(g, `M${k} -19 L${k} 4`, 'rgba(0,0,0,.35)', 1.4); line(g, `M${k + 1.4} -19 L${k + 1.4} 4`, 'rgba(255,255,255,.12)', 0.8); } rr(g, x + w / 2 - 12, -13, 24, 10, 1, 'rgba(12,8,24,.85)'); txt(g, label, x + w / 2, -8, 7, '#ffd9f4'); line(g, `M${x + 1} -21.5 L${x + w - 1} -21.5`, 'rgba(255,210,235,.6)', 1); };
    box(-72, 42, '#c4486a', '#4c1a38', 'KAIJU'); box(-27, 36, '#3aa6a0', '#123c52', '電脳'); box(12, 30, '#8f6ad0', '#2c1c58', 'NRG-9');
    hull(g, 'M46 -20 L60 -20 Q74 -16 77 0 L76 12 Q74 15 68 15 L46 15 Z', '#7a72a8', '#353058', '#171330', OR);
    glass(g, 'M52 -16 L61 -16 Q69 -12 72 -3 L52 -3 Z');
    rr(g, 52, -25, 8, 5, 1, '#241e40'); dot(g, 56, -26, 2, '#ffb347'); rad(g, 56, -26, 14, OR, 0.8); lamps(g, 76, 7, -74, 9);
  } },
  { name: 'Hoverbike', len: 66, draw(g) {
    thruster(g, -20, 12, MG, 8); thruster(g, 24, 10, MG, 6);
    hull(g, 'M-30 2 L-22 -6 L-8 -3 L4 -9 L20 -8 L34 1 L24 7 L8 4 L-6 9 L-26 9 Z', '#6a4a90', '#2c1c4c', '#140e2a', MG);
    tube(g, 'M-24 4 L-8 4 L4 -3 L26 0', MG, 1);
    line(g, 'M16 -8 L15 -14 L19 -15', '#8a82b8', 1.8); // handlebar
    line(g, 'M-7 -9 L6 -9 L9 1', '#1a2038', 5.4); line(g, 'M7 2 L13 2', '#0b0918', 3.6); // seated leg + boot on the peg
    fill(g, 'M-11 -9 Q-8 -20 3 -23 L9 -18 Q2 -14 -2 -8 Z', lin(g, -10, -22, 6, -8, ['#5a7ab0', '#1c2444'])); // leaning torso
    line(g, 'M4 -19 L9 -13 L17 -14', '#324470', 3.4); dot(g, 17, -14, 1.8, '#0b0918');
    oval(g, 10, -26, 6, 5.6, lin(g, 5, -32, 15, -20, ['#9fe8ff', '#2a2a68', '#120c24'])); line(g, 'M11 -26 L16 -25', '#bff6ff', 1.6);
    line(g, 'M4 -25 Q-8 -28 -18 -21', 'rgba(255,60,200,.85)', 2.4); // scarf
    lamps(g, 33, 1, -29, 0);
  } },
  { name: 'Police interceptor', len: 98, draw(g) {
    thruster(g, -28, 10, CY, 9); thruster(g, 26, 10, CY, 8);
    hull(g, 'M-46 -10 L-36 -8 L-14 -9 L20 -9 L46 1 L44 6 L30 9 L-36 9 L-44 4 Z', '#4a5278', '#1c2040', '#0c0e22', CY);
    fill(g, 'M-16 -4 L18 -4 L24 8 L-20 8 Z', '#dfe6f6'); txt(g, 'POLICE', 2, 2, 8, '#16204a');
    glass(g, 'M-14 -9 L-4 -18 L14 -18 L26 -8 Z');
    rr(g, -4, -23, 9, 4, 1, '#ff3050'); rr(g, 5, -23, 9, 4, 1, '#2e7bff'); rad(g, -1, -22, 26, RD, 0.7); rad(g, 11, -22, 26, '50,120,255', 0.7);
    fill(g, 'M-46 -10 L-38 -19 L-30 -8 Z', '#222850'); lamps(g, 44, 3, -45, -1);
  } },
  { name: 'Ambulance', len: 94, draw(g) {
    thruster(g, -26, 15, GR, 9); thruster(g, 26, 14, GR, 8);
    hull(g, 'M-44 -18 Q-44 -22 -38 -22 L14 -22 L26 -14 L42 -4 Q48 0 46 8 Q44 13 36 13 L-40 13 Q-44 13 -44 8 Z', '#f2f0fa', '#a9a6c8', '#43406a', GR);
    glass(g, 'M18 -17 L26 -13 L38 -4 L18 -4 Z');
    rr(g, -36, -14, 20, 14, 2, '#e23a52'); rr(g, -29, -12, 6, 10, 0, '#fff'); rr(g, -31, -10, 10, 6, 0, '#fff');
    rr(g, -44, 3, 90, 3, 0, '#e23a52'); txt(g, '救急', 0, -8, 10, '#c02844');
    rr(g, -12, -27, 16, 5, 2, '#ff3050'); rad(g, -4, -25, 28, RD, 0.7); seams(g, ['M14 -21 L14 12', 'M-12 -21 L-12 12']); lamps(g, 45, 6, -43, -10);
  } },
  { name: 'Courier drone', len: 54, draw(g) {
    for (const s of [-1, 1]) { line(g, `M${s * 6} -6 L${s * 24} -12`, '#4a4470', 3.4); rr(g, s * 24 - 3, -17, 6, 8, 2, '#2c2650'); oval(g, s * 24, -18, 14, 2.4, 'rgba(190,220,255,.45)'); dot(g, s * 24, -9, 1.6, s > 0 ? '#6dff8a' : '#ff4a66'); }
    hull(g, 'M-12 -10 Q0 -16 12 -10 L14 -2 Q0 4 -14 -2 Z', '#8a82b8', '#38325c', '#181430', CY);
    dot(g, 8, -5, 3.4, '#0a0816'); dot(g, 8.6, -5.4, 1.8, '#7ff2ff'); rad(g, 8, -5, 10, CY, 0.6);
    line(g, 'M-8 0 L-9 6 M8 0 L9 6', '#4a4470', 2); rr(g, -11, 5, 22, 15, 2, lin(g, 0, 5, 0, 20, ['#d8a060', '#6a4426'])); rr(g, -2, 5, 4, 15, 0, '#2ad0c8'); rr(g, 3, 11, 6, 4, 0, '#f4ead4');
  } },
  { name: 'Sky bus', len: 154, draw(g) {
    for (const x of [-52, -18, 20, 52]) thruster(g, x, 17, VI, 9);
    hull(g, 'M-74 -14 Q-72 -24 -56 -24 L52 -24 Q72 -22 76 -4 Q78 14 66 16 L-66 16 Q-78 14 -74 -14 Z', '#8a6ac0', '#3c2a68', '#1a1236', VI);
    rr(g, -66, -17, 124, 17, 5, '#171030'); for (let x = -63; x < 54; x += 15) { rr(g, x, -15, 12, 13, 2, lin(g, 0, -15, 0, -2, ['#fff0c4', '#e89a5a'])); if ((x + 63) % 45 !== 30) { dot(g, x + 6, -8, 2.6, '#3a2038'); rr(g, x + 2.5, -6, 7, 4, 2, '#3a2038'); } }
    glass(g, 'M61 -18 Q72 -14 73 -1 L61 -1 Z');
    rr(g, -56, 3, 72, 9, 2, '#0a0618'); txt(g, '07 ▸ NEO HARBOR', -20, 8, 7, '#6dffc8'); tube(g, 'M-72 2 L-60 2', CY); tube(g, 'M22 8 L68 8', CY); lamps(g, 75, 8, -74, -6);
  } },
  { name: 'Retro bubble car', len: 86, draw(g) {
    thruster(g, -20, 11, OR, 8); thruster(g, 20, 11, OR, 7);
    fill(g, 'M-40 -22 Q-30 -10 -14 -6 L-34 -2 Z', lin(g, 0, -22, 0, -2, ['#ff7ac0', '#8a2468'])); dot(g, -38, -19, 2.4, '#ff5a6e'); rad(g, -38, -19, 12, RD, 0.8);
    hull(g, 'M-38 -2 Q-24 -10 0 -9 Q34 -9 42 0 Q44 9 28 10 L-24 10 Q-40 8 -38 -2 Z', '#7ff0e0', '#1f8c9a', '#123658', MG);
    g.fillStyle = lin(g, -12, -26, 16, -8, ['rgba(230,250,255,.85)', 'rgba(90,150,230,.45)', 'rgba(255,90,200,.4)']); g.beginPath(); g.arc(3, -8, 17, Math.PI, 0); g.fill(); line(g, 'M-14 -8 A17 17 0 0 1 20 -8', '#e8f6ff', 1);
    dot(g, 5, -14, 4, '#3a2040'); rr(g, 0, -11, 10, 4, 2, '#3a2040'); line(g, 'M-6 -21 Q0 -25 7 -24', 'rgba(255,255,255,.8)', 1.6);
    line(g, 'M-36 3 L40 2', '#fff0d8', 2.2); lamps(g, 41, 4, -37, 2);
  } },
  { name: 'Wedge supercar', len: 104, draw(g) {
    thruster(g, -30, 9, MG, 11); thruster(g, 28, 8, CY, 9);
    hull(g, 'M-50 -9 L-44 -11 L-30 -7 L-6 -13 L12 -12 L52 3 L46 8 L-46 8 L-50 3 Z', '#ff5a8a', '#8a1450', '#26082c', CY);
    glass(g, 'M-12 -11 L-4 -13 L12 -11 L30 -3 L-18 -5 Z');
    fill(g, 'M-34 -2 L-12 -3 L-18 5 L-34 5 Z', '#1a0820'); for (let i = 0; i < 4; i++) line(g, `M${-32 + i * 5} -1 L${-34 + i * 5} 4`, '#ff9ab8', 1);
    fill(g, 'M-52 -16 L-38 -15 L-40 -12 L-52 -12 Z', '#3a0c30'); line(g, 'M-44 -13 L-42 -9', '#3a0c30', 2);
    tube(g, 'M-44 6 L44 6', CY, 1.1); seams(g, ['M-8 -5 L-2 6', 'M20 -5 L26 6']); lamps(g, 49, 3, -49, -3);
  } },
  { name: 'Noodle van', len: 96, draw(g) {
    thruster(g, -26, 17, OR, 9); thruster(g, 26, 16, OR, 8);
    hull(g, 'M-42 -20 L20 -20 L22 -8 L36 -8 Q46 -4 46 6 Q46 15 36 15 L-40 15 Q-46 14 -42 -20 Z', '#e8624a', '#8a2432', '#341028', OR);
    glass(g, 'M23 -6 L35 -6 Q42 -3 43 4 L23 4 Z');
    rr(g, -34, -14, 44, 18, 2, lin(g, 0, -14, 0, 4, ['#ffe8a8', '#d9763a']));
    dot(g, -22, -6, 4, '#3a1c24'); rr(g, -28, -3, 12, 7, 3, '#3a1c24'); rr(g, -26, -12, 8, 3, 1, '#f4ead4');
    for (const x of [-8, 3]) { rr(g, x - 4, -1, 8, 4, 2, '#f4ead4'); line(g, `M${x - 1} -3 q-3 -3 0 -6`, 'rgba(255,255,255,.7)', 1); }
    for (let i = 0; i < 7; i++) fill(g, `M${-37 + i * 7} -21 h7 l1 6 q-4 3 -8 0 Z`, i % 2 ? '#fff0d8' : '#d8283c');
    rr(g, -30, 6, 36, 8, 2, '#1a0a18'); txt(g, 'ラーメン', -12, 10.5, 7, '#ffd36a');
    line(g, 'M14 -20 L14 -17', '#222', 1); oval(g, 15, -12, 4.5, 6, '#ff5a3c'); rad(g, 15, -12, 16, OR, 0.7);
    rr(g, -22, -30, 9, 10, 1, '#4a3850'); rr(g, -24, -32, 13, 3, 1, '#6a5870'); for (let i = 0; i < 3; i++) dot(g, -20 - i * 7, -36 - i * 3, 3 + i * 1.6, 'rgba(230,215,250,.28)');
    lamps(g, 45, 8, -43, 6);
  } },
  { name: 'Executive limo', len: 148, draw(g) {
    for (const x of [-48, 44]) thruster(g, x, 10, YL, 13);
    hull(g, 'M-72 0 Q-70 -9 -52 -9 L40 -9 Q62 -7 76 2 Q74 9 62 9 L-66 9 Q-74 8 -72 0 Z', '#6a6480', '#23202e', '#0c0a14', YL);
    glass(g, 'M-40 -9 Q-32 -18 -20 -18 L24 -18 Q38 -17 48 -8 Z', '130,150,190');
    for (const x of [-22, -4, 14, 30]) line(g, `M${x} -18 L${x + 2} -9`, '#16121f', 2.4);
    line(g, 'M-68 1 L72 2', '#d8b060', 1.4); line(g, 'M-40 -9.5 L46 -9.5', '#d8b060', 1);
    dot(g, 58, -4, 1.6, '#ffd978'); seams(g, ['M-22 -8 L-24 8', 'M12 -8 L12 8']); lamps(g, 74, 3, -71, -1);
  } },
  { name: 'Manta glider', len: 116, draw(g) {
    thruster(g, -14, 8, CY, 12);
    fill(g, 'M-10 -2 L-46 -24 Q-14 -20 18 -5 Z', lin(g, 0, -24, 0, -2, ['#5a7ac8', '#1a2058']));
    tube(g, 'M-44 -23 Q-16 -19 14 -6', CY, 0.9);
    hull(g, 'M-56 -4 Q-30 -2 -14 -7 Q20 -14 58 -1 Q30 10 -10 9 Q-36 8 -56 -4 Z', '#4a8ac8', '#1a2a60', '#0c0c2a', VI);
    glass(g, 'M10 -9 Q26 -12 42 -4 L16 -3 Z', '150,255,230');
    for (let i = 0; i < 6; i++) { dot(g, -26 + i * 9, 3 - Math.sin(i / 5 * 3) , 1.3, '#9ffcff'); rad(g, -26 + i * 9, 3, 6, CY, 0.5); }
    line(g, 'M-56 -4 Q-66 -2 -70 -8', '#2a4a8a', 2); lamps(g, 56, -1, -69, -8);
  } },
  { name: 'Fire tender', len: 112, draw(g) {
    for (const x of [-36, 0, 34]) thruster(g, x, 14, OR, 9);
    rr(g, -52, -17, 66, 6, 1, '#5a2030'); for (let x = -50; x < 12; x += 8) line(g, `M${x} -22 L${x + 5} -16`, '#d8dcf0', 1.4); line(g, 'M-54 -22 L14 -22 M-54 -16 L14 -16', '#e8ecff', 1.6);
    hull(g, 'M-56 -11 L16 -11 L20 -20 L40 -20 Q54 -16 56 -2 Q58 12 46 13 L-52 13 Q-60 11 -56 -11 Z', '#ff5a4a', '#b81c2c', '#46081c', OR);
    glass(g, 'M24 -17 L39 -17 Q49 -13 51 -3 L24 -3 Z');
    for (const x of [-42, -24, -6]) { dot(g, x, 1, 7, '#3a0a18'); dot(g, x, 1, 5, '#8a8aa8'); dot(g, x, 1, 2, '#2a2440'); }
    rr(g, -56, 7, 112, 3, 0, '#ffe27a'); txt(g, '消防', 12, 0, 9, '#ffe27a'); rr(g, 26, -25, 14, 5, 2, '#ff3050'); rad(g, 33, -23, 26, RD, 0.7); seams(g, ['M20 -10 L20 12']); lamps(g, 55, 6, -55, -3);
  } },
  { name: 'Recycler barge', len: 118, draw(g) {
    for (const x of [-40, -4, 34]) thruster(g, x, 16, GR, 10);
    hull(g, 'M-58 -16 Q-52 -26 -40 -24 L10 -24 Q22 -22 20 -8 L20 14 L-56 14 Q-62 4 -58 -16 Z', '#8ac878', '#3a6c48', '#123028', GR);
    for (const x of [-46, -32, -18, -4, 10]) line(g, `M${x} -22 L${x - 3} 12`, 'rgba(0,0,0,.35)', 2);
    rr(g, -42, -12, 36, 14, 3, '#0c241c'); txt(g, '♻ RECYCLE', -24, -5, 7, '#9affb0');
    hull(g, 'M22 -12 L42 -12 Q56 -8 58 4 Q58 13 50 14 L22 14 Z', '#e8e4a0', '#a8942c', '#4a3a14', GR);
    glass(g, 'M28 -8 L42 -8 Q50 -5 52 2 L28 2 Z'); rr(g, 30, -17, 9, 5, 1, '#2a2418'); dot(g, 34, -18, 2, '#ffd640'); rad(g, 34, -18, 13, YL, 0.8);
    for (let i = 0; i < 4; i++) rr(g, -50 + i * 13, -29 + (i % 2) * 2, 9, 7, 2, ['#6a8ab8', '#b86a4a', '#8a8a98', '#4a9a8a'][i]); lamps(g, 57, 8, -58, 4);
  } },
  { name: 'Racing pod', len: 84, draw(g) {
    thruster(g, 4, 10, CY, 8);
    for (const y of [-6, 5]) { rr(g, -40, y - 3, 18, 7, 3, '#1c1832'); dot(g, -40, y + 0.5, 3.2, '#7ff2ff'); rad(g, -45, y, 14, CY, 0.9); line(g, `M-24 ${y} L-6 0`, '#4a4478', 2.6); }
    hull(g, 'M-14 -4 Q-8 -14 8 -13 Q30 -10 44 1 Q30 9 4 9 Q-12 8 -14 -4 Z', '#d8ff6a', '#5aa82c', '#14381c', CY);
    glass(g, 'M-4 -12 Q10 -17 22 -7 L-2 -6 Z'); dot(g, 5, -10, 3.4, '#1a1030');
    fill(g, 'M-10 -10 L-22 -22 L-4 -13 Z', '#2c6a24'); txt(g, '07', 14, 2, 9, '#12300c'); line(g, 'M-12 5 L38 2', '#fff', 1.2); lamps(g, 43, 1, -14, -3);
  } },
  { name: 'Armored transport', len: 104, draw(g) {
    for (const x of [-32, 28]) thruster(g, x, 16, YL, 11);
    hull(g, 'M-50 -18 L-44 -24 L24 -24 L34 -16 L48 -8 L52 8 L46 14 L-48 14 L-52 6 Z', '#6a6e88', '#2c3048', '#10121f', YL);
    glass(g, 'M28 -16 L34 -15 L45 -7 L28 -7 Z', '190,170,90');
    rr(g, -40, -17, 54, 24, 2, '#232638'); line(g, 'M-13 -17 L-13 7', '#10121f', 1.4); for (const [x, y] of [[-37, -14], [11, -14], [-37, 4], [11, 4], [-19, -5], [-8, -5]]) dot(g, x, y, 1.2, '#c8a848');
    rr(g, -50, 8, 100, 3, 0, '#d8b048'); txt(g, 'VAULT·CO', -13, -10, 7, '#ffd878'); dot(g, -13, 0, 3.4, '#c8a848'); dot(g, -13, 0, 1.4, '#232638'); lamps(g, 51, 5, -51, -6);
  } },
  { name: 'Soft-serve van', len: 92, draw(g) {
    thruster(g, -24, 16, MG, 9); thruster(g, 24, 15, MG, 8);
    hull(g, 'M-42 -18 Q-40 -22 -34 -22 L18 -22 L22 -9 L34 -9 Q45 -5 45 6 Q45 14 36 14 L-40 14 Q-45 12 -42 -18 Z', '#ffd0ec', '#e878b8', '#70245c', MG);
    glass(g, 'M23 -7 L33 -7 Q40 -4 42 3 L23 3 Z');
    rr(g, -32, -15, 40, 17, 2, lin(g, 0, -15, 0, 2, ['#fff4d8', '#ffb870'])); dot(g, -18, -7, 4, '#6a2c50'); rr(g, -24, -4, 12, 6, 3, '#6a2c50'); for (const [x, c] of [[-5, '#8a5a34'], [2, '#7ff0c0']]) { fill(g, `M${x - 3} -6 h6 l-3 8 Z`, '#d8a050'); dot(g, x, -8, 3.2, c); }
    for (let i = 0; i < 6; i++) fill(g, `M${-35 + i * 7.6} -22 h7.6 q-1 6 -3.8 6 q-3 0 -3.8 -6 Z`, i % 2 ? '#7ff0e0' : '#fff0f8');
    fill(g, 'M-22 -22 L-12 -22 L-17 -12 Z', '#d89850'); oval(g, -17, -26, 8, 4.4, '#fff0f8'); oval(g, -17, -31, 6, 3.8, '#ffe0f0'); oval(g, -17, -35.4, 3.8, 3, '#fff0f8'); dot(g, -17, -39, 2, '#ff3d6a'); rad(g, -17, -30, 20, MG, 0.4);
    txt(g, 'アイス', -10, 8, 8, '#fff'); lamps(g, 44, 7, -43, 4);
  } },
  { name: 'News pod', len: 90, draw(g) {
    thruster(g, -18, 12, CY, 9); thruster(g, 20, 11, CY, 7);
    line(g, 'M-6 -20 L-6 -30', '#8a86b0', 2); oval(g, -6, -31, 20, 2.4, 'rgba(190,220,255,.5)'); dot(g, -6, -31, 2.4, '#c4c0e0');
    fill(g, 'M-26 -3 L-46 -14 L-42 -2 Z', '#2a3c7c');
    hull(g, 'M-28 -8 Q-18 -22 8 -21 Q34 -18 42 -2 Q44 10 28 11 L-20 11 Q-32 6 -28 -8 Z', '#e8eefc', '#8a9ac8', '#2a3460', CY);
    glass(g, 'M10 -18 Q30 -15 38 -2 L10 -2 Z'); rr(g, -22, -10, 27, 12, 2, '#c8243c'); txt(g, 'NEWS 9', -8.5, -4, 7, '#fff');
    dot(g, 18, 12, 5.4, '#1c1a30'); dot(g, 20, 12.6, 2.6, '#7ff2ff'); rad(g, 20, 13, 13, CY, 0.7); dot(g, -34, -9, 2, '#ff4a66'); rad(g, -34, -9, 9, RD, 0.8); lamps(g, 42, 1, -29, 4);
  } },
  { name: 'Sky catamaran', len: 122, draw(g) {
    for (const x of [-36, 26]) thruster(g, x, 14, VI, 11);
    hull(g, 'M-52 3 L40 2 Q56 3 62 7 Q52 13 36 13 L-46 13 Q-56 10 -52 3 Z', '#c8a0ff', '#5a3c9a', '#1c1040', VI);
    for (const x of [-28, 20]) line(g, `M${x} 4 L${x - 4} -7`, '#8a7cc0', 3);
    hull(g, 'M-42 -7 Q-36 -15 -22 -15 L18 -14 Q36 -12 48 -5 L40 -3 L-40 -3 Z', '#fbf6ff', '#a89cd8', '#443a7c', VI);
    glass(g, 'M-22 -15 Q-14 -23 6 -22 Q18 -20 24 -13 Z', '150,255,230'); dot(g, -2, -17, 3, '#3a2050');
    tube(g, 'M-46 8 L52 7', CY, 0.9); line(g, 'M-34 -14 L-40 -28', '#c4c0e0', 1.4); fill(g, 'M-40 -28 L-54 -25 L-40 -21 Z', '#ff5a9a'); for (let i = 0; i < 5; i++) dot(g, -24 + i * 10, -8, 1.8, '#ffe8a8'); lamps(g, 60, 7, -51, 8);
  } },
  { name: 'Heavy-lift drone', len: 100, draw(g) {
    for (const x of [-44, -20, 20, 44]) { line(g, `M${x * 0.3} -14 L${x} -22`, '#4a4470', 3); rr(g, x - 3, -27, 6, 8, 2, '#2c2650'); oval(g, x, -28, 13, 2.2, 'rgba(190,220,255,.42)'); dot(g, x, -18, 1.6, x > 0 ? '#6dff8a' : '#ff4a66'); }
    hull(g, 'M-22 -18 Q0 -25 22 -18 L24 -10 Q0 -5 -24 -10 Z', '#ffd070', '#a86a20', '#3c2410', OR);
    dot(g, 14, -13, 3, '#0a0816'); dot(g, 14.6, -13.4, 1.6, '#7ff2ff');
    line(g, 'M-18 -8 L-30 4 M18 -8 L30 4', '#8a86b0', 1.8); rr(g, -34, 4, 68, 22, 2, lin(g, 0, 4, 0, 26, ['#3a8ac8', '#12305a'])); for (let x = -29; x < 32; x += 6) line(g, `M${x} 6 L${x} 24`, 'rgba(0,0,0,.32)', 1.6); rr(g, -16, 9, 32, 11, 1, 'rgba(10,8,24,.85)'); txt(g, 'HEAVY·9', 0, 14.5, 7, '#ffd9f4'); line(g, 'M-33 4.6 L33 4.6', 'rgba(255,215,240,.6)', 1); dot(g, -30, 29, 2, '#ffb347'); dot(g, 30, 29, 2, '#ffb347'); rad(g, 0, 28, 24, OR, 0.3);
  } },
];

// ---------------------------------------------------------------- walkers
function brolly(g, x, y, r, rgb, kind) {
  line(g, `M${x} ${y} L${x} ${y + 24}`, '#c8c4e0', 1.2);
  if (kind === 'paper') { fill(g, `M${x - r} ${y + 4} Q${x} ${y - 13} ${x + r} ${y + 4} Z`, lin(g, x - r, y, x + r, y, ['#ff8a6a', '#c8243c', '#6a1030'])); for (let i = -3; i <= 3; i++) line(g, `M${x} ${y - 5} L${x + i * r / 3.2} ${y + 4}`, 'rgba(255,220,150,.75)', 0.7); line(g, `M${x - r} ${y + 4} L${x + r} ${y + 4}`, '#ffd88a', 1); return; }
  const d = `M${x - r} ${y + 5} C${x - r} ${y - 11} ${x + r} ${y - 11} ${x + r} ${y + 5} Q${x + r * 0.66} ${y + 1} ${x + r * 0.33} ${y + 5} Q${x} ${y + 1} ${x - r * 0.33} ${y + 5} Q${x - r * 0.66} ${y + 1} ${x - r} ${y + 5} Z`;
  fill(g, d, `rgba(${rgb},.3)`); line(g, d, `rgba(${rgb},.95)`, 1.1);
  for (const k of [-0.5, 0, 0.5]) line(g, `M${x} ${y - 7} Q${x + k * r} ${y - 6} ${x + k * r * 1.3} ${y + 3}`, `rgba(${rgb},.6)`, 0.7);
  line(g, `M${x - r * 0.65} ${y - 2} Q${x - r * 0.35} ${y - 7} ${x} ${y - 7}`, 'rgba(255,255,255,.65)', 1.3); rad(g, x, y - 2, r * 1.5, rgb, 0.22);
}

const SKIN = ['#f2c4a0', '#dca078', '#b0754e', '#7c4a34', '#f6d6c0'];
const shade = (c, k) => { const n = parseInt(c.slice(1), 16); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))).toString(16).padStart(2, '0')).join(''); };
const poly = (g, pts, f) => { g.fillStyle = f; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
// tapered limb segment with round joints
function seg(g, a, b, w0, w1, c) {
  const an = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2, cx = Math.cos(an) / 2, cy = Math.sin(an) / 2;
  poly(g, [[a[0] + cx * w0, a[1] + cy * w0], [b[0] + cx * w1, b[1] + cy * w1], [b[0] - cx * w1, b[1] - cy * w1], [a[0] - cx * w0, a[1] - cy * w0]], c);
  dot(g, a[0], a[1], w0 / 2, c); dot(g, b[0], b[1], w1 / 2, c);
}
// two-bone joint; bend +1 puts the joint forward (knees), -1 back (elbows)
function ik(a, b, l1, l2, bend) {
  let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01), base = Math.atan2(dy, dx), A = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  return [a[0] + Math.cos(base - A * bend) * l1, a[1] + Math.sin(base - A * bend) * l1];
}
// cloth streaming backwards from the edge top..bottom: it narrows, ripples, lifts at the hem and creases into folds
function cloth(g, top, bot, len, droop, ph, f, edge, amp = 2.4) {
  const h = bot[1] - top[1], at = (v, t) => {
    const w = Math.sin(t * 6.5 - ph * 2 + v * 1.4) * amp * 1.35 * t, y0 = top[1] + (droop * 0.55 + h * 0.22) * t, y1 = bot[1] - h * 0.3 * t * t;
    return [top[0] + (bot[0] - top[0]) * v - len * t * (1.08 - 0.16 * Math.sin(v * Math.PI)) , y0 + (y1 - y0) * v + w];
  };
  const run = (v) => Array.from({ length: 13 }, (_, k) => at(v, k / 12));
  const A = run(0), B = run(1);
  poly(g, A.concat([at(0.5, 0.82)], B.slice().reverse()), f);
  const trace = (pts, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); pts.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  trace(run(0.36).slice(2, 12), 'rgba(0,0,0,.32)', 1.7); trace(run(0.7).slice(3, 12), 'rgba(0,0,0,.26)', 1.3);
  trace(run(0.22).slice(2, 11), 'rgba(255,255,255,.2)', 1); trace(run(0.56).slice(3, 11), 'rgba(255,255,255,.15)', 0.9);
  if (edge) trace(B, edge, 0.9);
}
// a tapering strand (hair lock, scarf end, ribbon, cable)
function strand(g, x, y, len, droop, ph, w, c, amp = 2.2) {
  let px = x, py = y;
  for (let i = 1; i <= 10; i++) { const t = i / 10, nx = x - len * t, ny = y + droop * t * t + Math.sin(t * 6 - ph * 2) * amp * t; line(g, `M${px} ${py} L${nx} ${ny}`, c, w * (1 - t * 0.65)); px = nx; py = ny; }
  return [px, py];
}

function legSet(ph, hy, stride) {
  const one = (p) => { const hip = [0, hy], foot = [Math.sin(p) * stride, -2.2 - Math.max(0, Math.cos(p)) * 4.2]; return { hip, foot, knee: ik(hip, foot, -hy * 0.52, -hy * 0.5, 1) }; };
  return [one(ph + Math.PI), one(ph)];
}
function drawLeg(g, L, o, far) {
  const k = far ? -0.3 : 0, c = shade(o.pants, k), w = o.legW || 5.2;
  if (o.cyber === 'blades' || o.cyber === 'legs' || (o.cyber === 'oneleg' && !far)) {
    const m = far ? '#4a5478' : '#b8c4e4', d = far ? '#262c48' : '#4a5480';
    seg(g, L.hip, L.knee, w, w * 0.7, o.cyber === 'oneleg' ? c : d);
    if (o.cyber === 'blades') { g.strokeStyle = m; g.lineWidth = 2.6; g.beginPath(); g.moveTo(L.knee[0], L.knee[1]); g.quadraticCurveTo(L.foot[0] - 7, L.foot[1] - 3, L.foot[0] + 3, L.foot[1] + 1.8); g.stroke(); }
    else { seg(g, L.knee, [L.foot[0], L.foot[1]], 3.4, 2, m); line(g, `M${L.knee[0] - 1.4} ${L.knee[1] + 1} L${L.foot[0] - 1.6} ${L.foot[1] - 2}`, d, 1); poly(g, [[L.foot[0] - 2, L.foot[1] - 1], [L.foot[0] + 5, L.foot[1] + 2.2], [L.foot[0] - 2.5, L.foot[1] + 2.2]], d); }
    dot(g, L.knee[0], L.knee[1], 1.9, far ? '#0f6a80' : '#00e5ff');
    return;
  }
  seg(g, L.hip, L.knee, w, w * 0.78, c); seg(g, L.knee, L.foot, w * 0.78, w * 0.52, c);
  const b = shade(o.boot || '#181222', k), bh = o.bootH || 0.28, s = [L.foot[0] + (L.knee[0] - L.foot[0]) * bh, L.foot[1] + (L.knee[1] - L.foot[1]) * bh];
  seg(g, s, L.foot, w * 0.74, w * 0.66, b);
  poly(g, [[L.foot[0] - 2.2, L.foot[1] - 1.6], [L.foot[0] + 2, L.foot[1] - 1.4], [L.foot[0] + 5.2, L.foot[1] + 0.6], [L.foot[0] + 5, L.foot[1] + 2.2], [L.foot[0] - 2.4, L.foot[1] + 2.2]], b);
  line(g, `M${L.foot[0] - 2} ${L.foot[1] + 2.2} L${L.foot[0] + 5} ${L.foot[1] + 2.2}`, o.sole || '#6a628c', 0.8);
}
function drawArm(g, S, hand, o, far) {
  const k = far ? -0.34 : 0, el = ik(S, hand, 8.8, 8.6, -1), skin = shade(o.skin, k);
  if (o.cyberArm && (o.cyberArm === 'both' || !far)) {
    const big = o.cyberArm === 'big', m = far ? '#4a5478' : '#c4cfee', d = '#3c456c';
    dot(g, S[0], S[1], big ? 5 : 3, m); seg(g, S, el, big ? 5.4 : 3.4, big ? 4 : 2.6, d); seg(g, el, hand, big ? 7 : 3.6, big ? 5 : 2.4, m);
    line(g, `M${el[0]} ${el[1]} L${hand[0]} ${hand[1]}`, '#00e5ff', 0.9); dot(g, el[0], el[1], big ? 2.4 : 1.6, '#00e5ff'); dot(g, hand[0], hand[1], big ? 3 : 1.7, m); if (big) rad(g, el[0], el[1], 9, CY, 0.5);
    return;
  }
  const sl = shade(o.sleeve || o.top, k), mid = [S[0] + (el[0] - S[0]) * 0.9, S[1] + (el[1] - S[1]) * 0.9];
  if (o.bare) { seg(g, S, el, 3.8, 3, skin); seg(g, el, hand, 3, 2.2, skin); dot(g, S[0], S[1], 2.4, sl); }
  else { seg(g, S, mid, 4.6, 3.8, sl); seg(g, el, hand, 3.8, 3, sl); }
  dot(g, hand[0], hand[1], 1.7, o.glove ? shade(o.glove, k) : skin);
}
function drawHead(g, x, y, o) {
  const s = o.skin;
  seg(g, [x - 0.8, y + 3], [x - 1.2, y + 8], 3.4, 3.6, shade(s, -0.2));
  g.fillStyle = lin(g, x - 5, y, x + 5, y, [shade(s, -0.28), s, s]);
  g.beginPath(); g.moveTo(x - 4.6, y - 0.5); g.bezierCurveTo(x - 4.8, y - 6.8, x + 4.4, y - 6.8, x + 4.4, y - 1.4); g.lineTo(x + 5.8, y + 1.2); g.lineTo(x + 4.4, y + 1.7); g.quadraticCurveTo(x + 4.6, y + 5, x + 1.4, y + 5); g.quadraticCurveTo(x - 4, y + 4.2, x - 4.6, y - 0.5); g.fill();
  dot(g, x - 1.2, y + 0.6, 1.1, shade(s, -0.18));
  if (o.eye) { rr(g, x + 1.4, y - 1.4, 3.6, 1.7, 0.8, `rgb(${o.eye})`); rad(g, x + 3.2, y - 0.6, 6, o.eye, 0.8); }
  else { dot(g, x + 2.7, y - 0.5, 0.75, '#241220'); line(g, `M${x + 1.8} ${y - 2} L${x + 3.9} ${y - 2.1}`, shade(s, -0.5), 0.7); }
  line(g, `M${x + 2.8} ${y + 3} L${x + 4.2} ${y + 2.9}`, shade(s, -0.45), 0.7);
}
// skull-cap hair: covers crown and back of head, never the face
const cap = (g, x, y, c, back = 1) => { g.fillStyle = c; g.beginPath(); g.moveTo(x + 4.2, y - 2.8); g.bezierCurveTo(x + 3, y - 7.6, x - 5.6, y - 7.4, x - 5.4, y - 0.4); g.quadraticCurveTo(x - 5.2, y + 2 * back, x - 3.2, y + 3 * back); g.lineTo(x - 2.6, y - 0.6); g.quadraticCurveTo(x - 1, y - 3.6, x + 4.2, y - 2.8); g.fill(); line(g, `M${x - 2.6} ${y - 4.8} Q${x} ${y - 6} ${x + 2.4} ${y - 4.8}`, shade(c, 0.35), 0.8); };
const hood = (g, x, y, c) => { g.fillStyle = lin(g, x - 8, y - 6, x + 5, y + 6, [shade(c, 0.15), c, shade(c, -0.4)]); g.beginPath(); g.moveTo(x + 5.4, y - 3.2); g.bezierCurveTo(x + 3, y - 10, x - 8, y - 9, x - 7.2, y + 1); g.quadraticCurveTo(x - 7, y + 6, x - 5, y + 9); g.lineTo(x + 1, y + 7); g.quadraticCurveTo(x - 4, y + 2, x - 2, y - 2); g.quadraticCurveTo(x + 1, y - 4.8, x + 5.4, y - 3.2); g.fill(); };
// shaded torso; hem = y of its lower edge
function torso(g, o, hem = -23, flare = 0) {
  const d = `M-4.6 -43 Q0 -45.2 3.8 -43 Q6.4 -39 5.6 -34 L4.2 -30 L${5 + flare} ${hem} L${-5.4 - flare} ${hem} L-4.4 -30 Q-6.6 -37 -4.6 -43 Z`;
  fill(g, d, lin(g, -7, 0, 7, 0, [shade(o.top, -0.42), o.top, shade(o.top, 0.22)])); line(g, 'M3.8 -43 Q6.4 -39 5.6 -34 L4.2 -30', shade(o.top, 0.45), 0.8);
}
const longCoat = (g, ph, o, len = 17, droop = 20, hem = -9) => cloth(g, [-3, -33], [1, hem], len, droop - 8, ph, lin(g, -len, 0, 2, 0, [shade(o.top, -0.55), shade(o.top, -0.15)]), o.trim, 2.2);
const coatFront = (g, o, hem = -11) => { fill(g, `M0 -31 L4.4 -29 L7 ${hem} L1.6 ${hem + 1.5} Z`, lin(g, 0, 0, 7, 0, [shade(o.top, -0.25), shade(o.top, 0.12)])); if (o.trim) line(g, `M4.4 -29 L7 ${hem}`, o.trim, 0.8); };
const brollyAt = (g, hx, hy, r, rgb, kind) => { brolly(g, hx, hy - 31, r, rgb, kind); line(g, `M${hx} ${hy - 8} L${hx} ${hy}`, '#c8c4e0', 1.2); }; // shaft held clear of the face

// shared build. o.behind / o.mid (over torso, under head) / o.hair / o.front add each citizen's gear.
function person(g, ph, o) {
  o = Object.assign({ skin: SKIN[0], top: '#3c3a5c', pants: '#2a2844' }, o);
  const bob = -Math.abs(Math.cos(ph)) * 0.9, s = Math.sin(ph), legs = legSet(ph, -25, o.stride || 8.5);
  const S = [-0.5, -40.5], hand = (p) => [S[0] + p * 6 + 1, S[1] + 16 - Math.abs(p) * 1.6];
  const near = o.hand || hand(-s * 0.9), far = o.farHand || hand(s * 0.9);
  g.save(); g.translate(0, bob);
  if (o.behind) o.behind(g, ph, o);
  drawArm(g, [S[0] + 1.6, S[1]], far, o, true);
  g.restore();
  drawLeg(g, legs[0], o, true); drawLeg(g, legs[1], o, false);
  g.save(); g.translate(0, bob);
  if (o.skirt) o.skirt(g, ph, o);
  if (!o.noTorso) torso(g, o, o.hem, o.flare);
  if (o.mid) o.mid(g, ph, o);
  drawHead(g, 0.6, -50, o);
  if (o.hair) o.hair(g, ph, o, 0.6, -50);
  drawArm(g, S, near, o, false);
  if (o.front) o.front(g, ph, o, near);
  g.restore();
}
const C = (name, rim, o, extra) => ({ name, rim, wide: !!extra, draw(g, ph) { person(g, ph, typeof o === 'function' ? o(ph) : Object.assign({}, o)); if (extra) extra(g, ph); } });

const WALK = [
  C('Punk', MG, { skin: SKIN[1], top: '#2c2838', pants: '#6a2438', boot: '#120c18', bootH: 0.55,
    mid(g) { for (const [x, y] of [[-4.6, -42], [-2.4, -43.4], [3, -43], [4.8, -41], [-4, -25], [0, -25], [4, -25]]) dot(g, x, y, 0.75, '#e8ecff'); rr(g, -2.6, -37, 5.4, 7, 1, '#ffd640'); line(g, 'M-1 -35 l2.4 3 m0 -3 l-2.4 3', '#2c2838', 0.9); line(g, 'M-5 -24 Q-1 -17 4 -23', '#c8cce0', 0.9); },
    hair(g, ph, o, x, y) { // mohawk rooted on the crown: every spike starts on the skull line
      for (const [bx, by, tx, ty] of [[3, -5.2, 7.4, -11], [0.8, -5.9, 3.2, -14], [-1.6, -5.7, -1.4, -15], [-3.6, -4.2, -6.4, -13], [-4.7, -1.9, -9.6, -8.4]]) poly(g, [[x + bx - 1.6, y + by + 0.5], [x + tx, y + ty], [x + bx + 1.4, y + by + 0.3]], '#ff2bd6');
      line(g, `M${x + 3.8} ${y - 4.4} Q${x - 0.6} ${y - 7.2} ${x - 4.8} ${y - 1}`, '#c818a8', 2); dot(g, x - 1.4, y + 2.2, 0.8, '#e8ecff'); rad(g, x - 1, y - 10, 11, MG, 0.4); } }),
  C('Street samurai', RD, { top: '#8c2436', pants: '#201a30', trim: '#ffb060', eye: RD, bootH: 0.6,
    behind(g, ph, o) { longCoat(g, ph, o, 19, 22); line(g, 'M7 -20 L-10 -47', '#16121f', 2.6); line(g, 'M-10 -47 L-15 -55', '#d8b060', 2.2); line(g, 'M-12.6 -45.4 L-7.4 -48.6', '#d8b060', 1.4); },
    mid(g, ph, o) { coatFront(g, o); line(g, 'M-4 -42 L4 -29', '#2a1420', 1.6); rr(g, -5.6, -29, 11, 3, 1, '#ffb060'); },
    hair(g, ph, o, x, y) { cap(g, x, y, '#14101c'); dot(g, x - 3.4, y - 6.6, 2.6, '#14101c'); strand(g, x - 5, y - 7, 9, 5, ph, 2.4, '#14101c'); line(g, `M${x - 4.6} ${y - 5.4} l2 -1.4`, '#ff3050', 1.4); } }),
  C('Netrunner', CY, { skin: SKIN[3], top: '#1c4c60', pants: '#191a30', eye: CY, cyberArm: 'one', trim: '#00e5ff',
    mid(g) { tube(g, 'M-1 -42 L0.6 -33 L-1.6 -26', CY, 0.8); rr(g, 1.6, -34, 3.4, 5, 1, '#0c1830'); dot(g, 3.3, -32, 0.8, '#7ff2ff'); },
    hair(g, ph, o, x, y) { cap(g, x, y, '#101c30'); const cols = ['#00e5ff', '#ff2bd6', '#7a5cff', '#00e5ff', '#ff2bd6']; cols.forEach((c, i) => { const e = strand(g, x - 3.6, y - 5 + i * 1.6, 13 + (i % 2) * 5, 11 + i * 2.4, ph + i * 0.8, 1.7, c, 2); dot(g, e[0], e[1], 1.1, '#e8ffff'); }); rr(g, x - 3.4, y - 2.6, 3.4, 4.6, 1.4, '#c4cfee'); dot(g, x - 1.7, y - 0.3, 0.9, '#00e5ff'); } }),
  C('Caped courier', GR, { skin: SKIN[2], top: '#35505c', pants: '#2a3038', bootH: 0.5, glove: '#1a1c24',
    behind(g, ph) { cloth(g, [-3, -43], [-3, -28], 22, 17, ph, lin(g, -24, 0, -3, 0, ['#14584c', '#2cc088']), '#9affc8', 3.4); },
    mid(g) { line(g, 'M-4 -42 L4 -30', '#d8a040', 2); rr(g, -1, -31, 8, 8, 2, '#a8702c'); line(g, 'M0 -28 h6', '#ffd88a', 0.8); },
    hair(g, ph, o, x, y) { cap(g, x, y, '#1c140e'); rr(g, x - 4.6, y - 5.6, 9.6, 2.2, 1, '#3a3028'); rr(g, x + 1, y - 6.6, 4.6, 3.6, 1.6, '#7ff2c0'); poly(g, [[x + 1.8, y + 1], [x + 6, y + 1.6], [x + 5.4, y + 5], [x + 2, y + 5]], '#2a3038'); dot(g, x + 4.4, y + 3.2, 1, '#7dffb0'); } }),
  C('Neon geisha', OR, (ph) => ({ skin: SKIN[4], top: '#1f8c9a', pants: '#14404c', stride: 4.5, noTorso: true, farHand: [4, -27], hand: [10, -36], boot: '#6a3a24',
    skirt(g) { const s = Math.sin(ph) * 2; fill(g, `M-4.6 -43 Q0 -45 4 -43 L5 -29 L${7 + s} -5 L${-8 - s} -5 L-5 -29 Z`, lin(g, -8, 0, 8, 0, ['#123c58', '#1f8c9a', '#48d8c8'])); for (const [x, y] of [[-4, -12], [3, -18], [-1, -8], [4, -9], [-3, -22]]) { dot(g, x, y, 1.5, '#ffd0e8'); dot(g, x, y, 0.55, '#ff4aa0'); } },
    mid(g) { strand(g, -4, -32, 17, 8, ph, 3, '#ff4a8a', 3); strand(g, -4, -30, 14, 15, ph + 1.3, 2.4, '#ffb060', 3); rr(g, -5.6, -34, 10.8, 6, 1.4, '#d8305c'); rr(g, -8, -35, 4.6, 8, 2, '#a81c48'); line(g, 'M-1 -44 L2 -38 L4 -43', '#ffe0ec', 1.2); },
    hair(g, p, o, x, y) { cap(g, x, y, '#16101c'); dot(g, x - 3.4, y - 6, 3.6, '#16101c'); line(g, `M${x - 7.6} ${y - 9} L${x + 0.4} ${y - 4.4}`, '#ffd640', 0.9); dot(g, x - 7.6, y - 9, 1.2, '#ff4a8a'); },
    front(g) { cloth(g, [7, -37], [8, -30], 9, 15, ph, '#2fb4b4', '#ffd0e8', 1.8); brollyAt(g, 10, -36, 17, '', 'paper'); dot(g, 10, -36, 1.7, SKIN[4]); } })),
  C('Chrome-arm bruiser', CY, { skin: SKIN[2], top: '#8a5a2c', pants: '#32402c', cyberArm: 'big', legW: 6.4, bootH: 0.5,
    mid(g) { fill(g, 'M0 -44 L3.4 -43 L4 -27 L0.6 -27 Z', '#1c1828'); line(g, 'M-3.6 -41 L-2.6 -28', '#d8a860', 0.9); rr(g, -5.8, -27, 11.6, 3.4, 1, '#16121f'); rr(g, 0.6, -27, 3, 3.4, 0.6, '#ffd640'); },
    hair(g, ph, o, x, y) { line(g, `M${x + 3.6} ${y - 4} Q${x - 4} ${y - 7.4} ${x - 4.4} ${y - 0.6}`, '#e8e4f4', 1.8); line(g, `M${x + 1.2} ${y + 4} q1.8 1.4 3 -0.2`, '#d8d0e0', 1.6); } }),
  C('Blade sprinter', MG, { skin: SKIN[1], top: '#e0407a', pants: '#241c38', cyber: 'blades', stride: 11, bare: true, hem: -29,
    mid(g) { rr(g, -4.6, -29.5, 9.2, 5.5, 2, '#241c38'); line(g, 'M-3 -42 L2 -31', '#ffe0f0', 1); },
    hair(g, ph, o, x, y) { cap(g, x, y, '#ffcf3a'); dot(g, x - 4.6, y - 4.4, 2, '#00e5ff'); for (let i = 0; i < 3; i++) strand(g, x - 5, y - 5 + i, 18 - i * 2, 6 + i * 5, ph + i, 3, ['#ffd640', '#ffb020', '#fff08a'][i], 2.6); } }),
  C('Billowing detective', YL, { top: '#a8824e', pants: '#2c2430', trim: '#e8c890', glove: '#2a1c18',
    behind(g, ph, o) { longCoat(g, ph, o, 18, 19, -8); },
    mid(g, ph, o) { coatFront(g, o, -9); fill(g, 'M-1 -44 L3.6 -43 L2 -34 Z', '#e8e4f0'); line(g, 'M2 -42 L1.6 -35', '#a8243c', 1.3); poly(g, [[-3, -45], [1, -40], [-4, -37]], '#c8a068'); rr(g, -5.4, -29.4, 11, 2.4, 1, '#4a3428'); },
    hair(g, ph, o, x, y) { cap(g, x, y, '#3a2a20'); fill(g, `M${x - 8.6} ${y - 3.4} Q${x} ${y - 6.2} ${x + 9.4} ${y - 3} L${x + 8.6} ${y - 2} Q${x} ${y - 4.4} ${x - 8} ${y - 2.2} Z`, '#4a3426'); fill(g, `M${x - 4.8} ${y - 4.6} Q${x - 5} ${y - 11} ${x} ${y - 10} Q${x + 4.6} ${y - 11} ${x + 5} ${y - 4.4} Z`, '#6a4c34'); line(g, `M${x - 4.8} ${y - 5.4} Q${x} ${y - 6.8} ${x + 4.8} ${y - 5.2}`, '#241810', 1.4); line(g, `M${x + 4} ${y + 3} L${x + 8.4} ${y + 3.4}`, '#e8e4f0', 0.9); dot(g, x + 8.6, y + 3.4, 0.9, '#ff7a30'); rad(g, x + 8.6, y + 3.4, 5, OR, 0.8); } }),
  C('Scarf drifter', CY, { skin: SKIN[1], top: '#34304c', pants: '#46405c', sleeve: '#4a4468', bootH: 0.6,
    behind(g, ph) { strand(g, -3, -43, 27, 12, ph, 5, '#00b8d8', 3.6); strand(g, -3, -41, 21, 20, ph + 1.6, 3.6, '#00e5ff', 3); },
    mid(g) { rr(g, -5.2, -29, 10.4, 2.6, 1, '#8a6a3c'); rr(g, -6, -29, 4, 7, 1, '#6a5030'); },
    hair(g, ph, o, x, y) { hood(g, x, y, '#4a4468'); fill(g, `M${x - 3} ${y + 1.4} L${x + 6} ${y + 1.2} Q${x + 5} ${y + 7} ${x - 2} ${y + 7} Z`, '#00b8d8'); rr(g, x - 4, y + 4.6, 9, 3.6, 1.8, '#00e5ff'); } }),
  C('Hologram idol', MG, (ph) => ({ skin: SKIN[4], top: '#f4ecff', pants: '#f2c4a0', boot: '#ff6ac8', bootH: 0.85, sole: '#fff', bare: true, sleeve: '#ff6ac8', hem: -30,
    skirt(g) { for (let i = 0; i < 3; i++) { const w = Math.sin(ph * 1 + i * 2) * 1.2; fill(g, `M-4 -31 L4 -31 L${9 - i * 1.5 + w} ${-18 - i * 3} Q0 ${-15 - i * 3} ${-11 + i * 1.5 + w} ${-17 - i * 3} Z`, ['rgba(0,229,255,.55)', 'rgba(180,120,255,.7)', 'rgba(255,106,200,.9)'][i]); } },
    mid(g) { dot(g, 2, -39, 1.6, '#00e5ff'); rr(g, -4.4, -31.6, 8.8, 2, 1, '#00e5ff'); },
    hair(g, p, o, x, y) { cap(g, x, y, '#ff6ac8'); strand(g, x - 4, y - 5, 17, 20, ph, 4.6, '#ff6ac8', 2.8); strand(g, x - 2.6, y - 6, 12, 28, ph + 1.4, 3.4, '#ff9ade', 2.4); dot(g, x - 3.6, y - 5.4, 2, '#00e5ff'); line(g, `M${x - 1} ${y - 1} Q${x + 1} ${y + 4} ${x + 5.6} ${y + 3.6}`, '#c4cfee', 0.8); },
    front(g) { for (let i = 0; i < 3; i++) { const x = 12 + i * 3, y = -34 - i * 11 + Math.sin(ph + i * 2) * 2; dot(g, x, y, 1.6, '#9ffcff'); line(g, `M${x + 1.5} ${y} L${x + 1.5} ${y - 5} l2.6 1.4`, '#9ffcff', 0.9); } } })),
  C('LED poncho', VI, { skin: SKIN[1], top: '#4a3a6c', pants: '#1e1c34', boot: '#e8e4f4', 
    front(g, ph) { const s = Math.sin(ph * 2) * 1.6; const d = `M-2 -44 Q6 -43 8 -36 L${11 + s * 0.4} -18 Q0 -15 -9 -18 L${-17 - s} ${-21 + s} Q-10 -34 -2 -44 Z`; fill(g, d, 'rgba(180,150,255,.34)'); line(g, d, 'rgba(220,200,255,.9)', 0.8); tube(g, `M${-17 - s} ${-21 + s} Q-8 -17 0 -17.6 Q6 -17.8 ${11 + s * 0.4} -18`, VI, 0.9); },
    hair(g, ph, o, x, y) { cap(g, x, y, '#6a3ca4', 2.4); } }),
  C('Halo monk', YL, { skin: SKIN[2], top: '#e07a24', pants: '#7a3414', boot: '#6a3a24', stride: 6.5, sleeve: '#c8601c',
    behind(g, ph, o) { cloth(g, [-3, -42], [0, -10], 14, 14, ph, lin(g, -16, 0, 0, 0, ['#7a2c10', '#c05818']), '#ffd640', 2); },
    skirt(g) { fill(g, 'M-5 -31 L5 -31 L8 -9 L-7 -9 Z', lin(g, -8, 0, 8, 0, ['#8a3a12', '#d8701c', '#f89430'])); },
    mid(g) { line(g, 'M-4 -43 L4.6 -29', '#ffd640', 2.4); for (let i = 0; i < 7; i++) dot(g, -2 + i * 1, -41 + Math.sin(i / 6 * Math.PI) * 6, 1.1, '#6a2c14'); },
    hair(g, ph, o, x, y) { g.strokeStyle = '#ffe27a'; g.lineWidth = 1.3; g.beginPath(); g.ellipse(x - 1, y - 11, 7.6, 2.3, -0.08, 0, TAU); g.stroke(); rad(g, x - 1, y - 11, 13, YL, 0.55); dot(g, x + 2, y - 3.6, 0.9, '#ffe27a'); } }),
  C('Four-arm mechanic', OR, { skin: SKIN[0], top: '#3a6c8c', pants: '#2c4058', glove: '#d8a040', bootH: 0.45,
    behind(g, ph) { for (const [k, hx, hy] of [[0, -19, -52], [1, -21, -33]]) { const wob = Math.sin(ph * 1 + k * 2) * 2.4, a = [-6, -39 + k * 4], b = [-15, -48 + k * 12 + wob], c = [hx + wob * 0.5, hy + wob]; seg(g, a, b, 2.8, 2.2, '#c89030'); seg(g, b, c, 2.2, 1.6, '#f0b848'); dot(g, b[0], b[1], 1.8, '#4a3a20'); line(g, `M${c[0]} ${c[1]} l-4 -2.4 M${c[0]} ${c[1]} l-4 2.4`, '#e8ecff', 1.4); dot(g, c[0], c[1], 1.2, '#00e5ff'); } rr(g, -11, -43, 7, 15, 2.4, '#5a4a30'); rr(g, -10, -40, 4, 3, 1, '#00e5ff'); },
    mid(g) { line(g, 'M-3 -43 L-3 -33 L3 -33 L3 -43', '#d8a040', 1.3); rr(g, -5.4, -28.6, 11, 3, 1, '#7a5a2c'); },
    hair(g, ph, o, x, y) { cap(g, x, y, '#c84a20'); strand(g, x - 4.4, y - 1, 7, 8, ph, 2.6, '#c84a20'); rr(g, x + 0.6, y - 2.4, 5.4, 3.4, 1.6, '#ffb040'); line(g, `M${x - 4.4} ${y - 1.6} L${x + 0.8} ${y - 1.2}`, '#2a1c14', 1.2); } }),
  C('Exo-frame porter', GR, { skin: SKIN[3], top: '#5a6450', pants: '#343c30', stride: 7, hand: [12, -33], farHand: [13, -34], bootH: 0.5,
    mid(g) { line(g, 'M-4 -43 L-5.6 -26 L-2 -13', '#ffc02a', 2); for (const [x, y] of [[-4, -43], [-5.6, -26], [-2, -13]]) dot(g, x, y, 1.9, '#e8ecff'); line(g, 'M-4 -37 L5 -36 M-5 -27 L4 -27', '#ffc02a', 1.4); },
    hair(g, ph, o, x, y) { cap(g, x, y, '#12100c'); fill(g, `M${x - 5.4} ${y - 2.6} Q${x - 4.6} ${y - 9} ${x + 1} ${y - 8} Q${x + 5} ${y - 7} ${x + 5} ${y - 3} L${x + 7.4} ${y - 2.4} L${x - 5.4} ${y - 2} Z`, '#ffc02a'); dot(g, x + 3, y - 5.4, 1.1, '#fff'); rad(g, x + 3, y - 5.4, 7, WH, 0.6); },
    front(g) { rr(g, 8.4, -45, 14, 13, 1.6, lin(g, 8, -45, 22, -32, ['#b8864c', '#5a3c24'])); line(g, 'M8.4 -38.6 h14 M15.4 -45 v13', '#7dffb0', 0.9); line(g, 'M-1 -40 L6 -33 L14 -31.4', '#ffc02a', 1.8); dot(g, 11.6, -32, 1.8, '#2a1c18'); } }),
  C('Coat-cape executive', VI, { skin: SKIN[1], top: '#2a2440', pants: '#2a2440', boot: '#eee8fa', bootH: 0.2, legW: 4.6,
    behind(g, ph) { cloth(g, [-2, -43], [-2, -9], 15, 12, ph, lin(g, -17, 0, -2, 0, ['#8a86b0', '#fbfaff']), '#d8b060', 2.4); },
    mid(g) { line(g, 'M-1 -43 L1 -34', '#d8b060', 1); dot(g, 1, -33.6, 1.3, '#b478ff'); poly(g, [[-5.4, -44.6], [0, -42.6], [-5.8, -37]], '#fbfaff'); },
    hair(g, ph, o, x, y) { cap(g, x, y, '#e8e4f8', 2.2); line(g, `M${x - 4.4} ${y - 1} L${x - 3.4} ${y + 4.6}`, '#e8e4f8', 3); line(g, `M${x - 1.6} ${y} L${x + 1.6} ${y + 2.8}`, '#c4a0ff', 0.9); dot(g, x - 1.4, y + 0.4, 1.4, '#b478ff'); rad(g, x - 1.4, y + 0.4, 6, VI, 0.8); } }),
  C('Veiled oracle', VI, { skin: SKIN[2], top: '#3c1c6c', pants: '#281250', stride: 5, eye: '230,180,255', sleeve: '#4c2884',
    skirt(g, ph) { fill(g, `M-5 -31 L5 -31 L${8 + Math.sin(ph)} -5 L-9 -5 Z`, lin(g, -9, 0, 9, 0, ['#1c0a40', '#4c2884', '#6a40a8'])); line(g, 'M-8 -7 Q0 -5 8 -7', '#ffd878', 1); },
    mid(g) { for (let i = 0; i < 3; i++) line(g, `M-3.4 ${-42 + i * 3} Q1 ${-36 + i * 3} 4 ${-42 + i * 3}`, '#ffd878', 0.8); },
    hair(g, ph, o, x, y) { cloth(g, [x - 1, y - 7], [x - 3.4, y + 5], 21, 20, ph, 'rgba(200,150,255,.45)', 'rgba(255,225,255,.95)', 3); g.fillStyle = 'rgba(170,120,240,.75)'; g.beginPath(); g.moveTo(x + 4.6, y - 3); g.bezierCurveTo(x + 2, y - 9.6, x - 7, y - 8, x - 6, y + 4); g.lineTo(x - 2.6, y + 3); g.quadraticCurveTo(x - 2.6, y - 4, x + 4.6, y - 3); g.fill(); line(g, `M${x + 4.6} ${y - 3} Q${x - 1} ${y - 4.6} ${x - 2.6} ${y - 1}`, '#ffd878', 1); } }),
  C('Hooded scavenger', OR, { skin: SKIN[1], top: '#4c4434', pants: '#2c2820', stride: 7.5, bootH: 0.65, glove: '#2c2018', hand: [9, -32],
    behind(g, ph) { cloth(g, [-3, -43], [-3, -17], 17, 15, ph, lin(g, -20, 0, -3, 0, ['#2c2618', '#6a5c40']), null, 3); for (let i = 0; i < 3; i++) strand(g, -9 - i * 3, -20 - i * 1.5, 8, 7, ph + i, 2.2, '#4c4230'); rr(g, -12, -41, 8, 12, 3, '#5a3c28'); line(g, 'M-8 -41 L-9 -52', '#8a8498', 0.9); dot(g, -9, -52, 1.2, '#ff3050'); },
    hair(g, ph, o, x, y) { hood(g, x, y, '#6a5c40'); fill(g, `M${x + 0.6} ${y - 1.8} L${x + 6} ${y - 1} L${x + 7} ${y + 4} Q${x + 3} ${y + 7} ${x} ${y + 4} Z`, '#2c2a30'); dot(g, x + 3.4, y - 0.2, 1.5, '#ffb040'); rad(g, x + 3.4, y - 0.2, 6, OR, 0.8); dot(g, x + 6, y + 3.4, 2, '#5a5660'); },
    front(g, ph) { line(g, 'M9 -32 L9 -28', '#8a8498', 0.8); rr(g, 6.4, -28, 5.4, 7, 1.4, '#ffb347'); line(g, 'M6.4 -28 h5.4 M6.4 -21 h5.4', '#3a2c20', 1.2); rad(g, 9, -24.5, 15, OR, 0.65); } }),
  C('Glow skater', CY, (ph) => ({ skin: SKIN[3], top: '#d8f060', pants: '#2c3468', bare: true, sleeve: '#d8f060', stride: 11, boot: '#f4f0ff', hem: -29,
    mid(g) { rr(g, -4.6, -29.4, 9.2, 5, 2, '#2c3468'); line(g, 'M-4 -33 L4.6 -33', '#ff2bd6', 1.4); },
    hair(g, p, o, x, y) { cap(g, x, y, '#3a1c60'); for (let i = 0; i < 4; i++) strand(g, x - 4, y - 5 + i * 1.8, 18 - i * 2, 5 + i * 5, ph + i * 0.7, 2.8, i % 2 ? '#7a3cc0' : '#4c2484', 2.6); g.strokeStyle = '#ff2bd6'; g.lineWidth = 1.4; g.beginPath(); g.arc(x - 0.6, y - 1, 5.8, Math.PI * 1.1, Math.PI * 1.75); g.stroke(); dot(g, x - 1.6, y + 0.4, 2.4, '#ff2bd6'); } }), (g, ph) => { for (const L of legSet(ph, -25, 11)) { for (const dx of [-1.4, 1.6, 4.4]) { dot(g, L.foot[0] + dx, L.foot[1] + 3, 1.5, '#00e5ff'); } rad(g, L.foot[0] + 1.5, L.foot[1] + 3, 9, CY, 0.6); } }),
  C('Cable-spine android', VI, { skin: '#e4e2f6', top: '#d8d6f0', pants: '#8a88b4', cyber: 'legs', cyberArm: 'both', noTorso: true, eye: VI,
    behind(g, ph) { for (let i = 0; i < 4; i++) { const e = strand(g, -3.4, -41 + i * 4, 11 + (i % 2) * 6, 11 + i * 3, ph + i, 1.5, i % 2 ? '#b478ff' : '#5a54a0', 2.4); dot(g, e[0], e[1], 1.2, '#d8b8ff'); } },
    skirt(g) { fill(g, 'M-4.6 -43 Q0 -45 4.4 -43 L5.4 -38 L3 -33 L-3 -33 L-5 -38 Z', lin(g, -6, 0, 6, 0, ['#8a86b8', '#fbfaff'])); for (let i = 0; i < 4; i++) rr(g, -2.4, -33 + i * 2.2, 4.4, 1.5, 0.6, '#b8b4dc'); fill(g, 'M-4 -25 L4 -25 L3 -21 L-3 -21 Z', '#c8c4e8'); dot(g, 1.4, -39, 1.9, '#b478ff'); rad(g, 1.4, -39, 9, VI, 0.8); },
    hair(g, ph, o, x, y) { line(g, `M${x + 2.6} ${y - 5.6} Q${x - 5.4} ${y - 5} ${x - 3.6} ${y + 3}`, '#5a54a0', 1.4); dot(g, x - 1.4, y + 0.6, 1.9, '#5a54a0'); line(g, `M${x - 1.4} ${y - 1} L${x - 3} ${y - 9}`, '#8a86b8', 0.9); dot(g, x - 3, y - 9, 1.1, '#d8b8ff'); } }),
  C('Ribbon raver', MG, (ph) => ({ skin: SKIN[1], top: '#16d0c0', pants: '#40205c', bare: true, sleeve: '#16d0c0', flare: 1, hand: [11, -47 + Math.sin(ph) * 2], farHand: [-7, -45 - Math.sin(ph) * 2], boot: '#ffd640', bootH: 0.7,
    behind(g) { strand(g, -7, -45, 20, 20, ph + 2, 2.8, '#00e5ff', 5); strand(g, 11, -47 + Math.sin(ph) * 2, 33, 30, ph, 3.2, '#ff2bd6', 4); },
    mid(g) { tube(g, 'M-4 -38 L4.6 -38', MG, 0.8); tube(g, 'M-4.4 -27 L4.4 -27', YL, 0.8); },
    hair(g, p, o, x, y) { cap(g, x, y, '#7dff6a'); dot(g, x - 2, y - 7, 3.4, '#7dff6a'); dot(g, x + 1.8, y - 6.4, 2.4, '#4ad84a'); rr(g, x + 0.8, y - 2.2, 5, 2.6, 1.2, '#ff2bd6'); },
    front(g) { rad(g, 11, -47, 10, MG, 0.7); } })),
  C('Holo-wing courier', CY, { skin: SKIN[0], top: '#2c3c7c', pants: '#1c2048', trim: '#7ff2ff', bootH: 0.55,
    behind(g, ph) { const f = Math.sin(ph * 1) * 2.4; for (let i = 0; i < 4; i++) { const tx = -21 + i * 2.6, ty = -61 + i * 9.5 + f * (1 - i * 0.2); poly(g, [[-5, -40 + i * 2], [tx, ty], [tx + 4, ty + 7]], `rgba(${i % 2 ? MG : CY},.42)`); line(g, `M-5 ${-40 + i * 2} L${tx} ${ty} L${tx + 4} ${ty + 7}`, '#bff8ff', 0.8); } rad(g, -14, -45, 20, CY, 0.3); rr(g, -9, -43, 5.4, 12, 2, '#c4cfee'); },
    mid(g) { line(g, 'M-3 -43 L3.4 -31', '#7ff2ff', 1.2); },
    hair(g, ph, o, x, y) { cap(g, x, y, '#bff4ff'); poly(g, [[x - 3.4, y - 5.4], [x - 10, y - 8], [x - 4.8, y - 2]], '#bff4ff'); rr(g, x + 0.8, y - 2.4, 5.4, 3, 1.4, '#00e5ff'); rad(g, x + 3.4, y - 1, 8, CY, 0.7); } }),
  C('Old-timer, chrome leg', YL, { skin: SKIN[1], top: '#7a6a48', pants: '#3c3428', cyber: 'oneleg', stride: 6, hand: [11, -27],
    mid(g) { rr(g, -5.4, -29, 11, 2.6, 1, '#4a3a24'); line(g, 'M1 -43 L2 -29', '#4a3c28', 0.9); },
    hair(g, ph, o, x, y) { fill(g, `M${x + 2} ${y + 2.4} Q${x + 7} ${y + 4} ${x + 3.4} ${y + 12} Q${x - 1} ${y + 8} ${x - 1} ${y + 3} Z`, '#e8e4f0'); fill(g, `M${x - 11} ${y - 2} L${x} ${y - 12} L${x + 11} ${y - 2} Q${x} ${y - 5} ${x - 11} ${y - 2} Z`, lin(g, x - 11, 0, x + 11, 0, ['#8a6430', '#f0d088', '#c89c50'])); for (let i = -2; i <= 2; i++) line(g, `M${x} ${y - 11.6} L${x + i * 4} ${y - 3.6}`, 'rgba(90,60,20,.45)', 0.6); },
    front(g) { line(g, 'M11 -27 L14 0', '#a87440', 1.8); dot(g, 11, -27, 1.7, SKIN[1]); } }),
  C('Walking a robo-dog', CY, { skin: SKIN[4], top: '#c83c44', pants: '#262438', trim: '#ff8a70', hand: [10, -28],
    behind(g, ph, o) { longCoat(g, ph, o, 14, 18, -12); },
    mid(g, ph, o) { coatFront(g, o, -13); },
    hair(g, ph, o, x, y) { cap(g, x, y, '#1c8a98', 2); strand(g, x - 4, y - 1, 9, 9, ph, 3.4, '#1c8a98'); } },
    (g, ph) => { line(g, 'M10 -28 Q17 -14 27 -18', '#7ff2ff', 0.9); g.save(); g.translate(33, 0); for (const [x, o] of [[-7, Math.PI], [-4, 0], [5, 0], [8, Math.PI]]) { const k = Math.sin(ph * 1 + o) * 3, c = o ? '#5a6488' : '#aab6d4'; line(g, `M${x} -12 L${x - 2 + k * 0.4} -6 L${x + k} -1`, c, 2.2); } rr(g, -10, -19, 20, 9, 4, lin(g, 0, -19, 0, -10, ['#e8eefc', '#5a6488'])); rr(g, 6, -27, 11, 10, 3, lin(g, 6, -27, 17, -17, ['#e8eefc', '#6a74a0'])); fill(g, 'M8 -26 L9 -32 L12 -26 Z', '#8a94b8'); rr(g, 12, -24, 6, 2.6, 1, '#00e5ff'); rad(g, 15, -23, 8, CY, 0.8); strand(g, -10, -17, 7, -9, ph * 2, 2, '#aab6d4', 1.4); g.restore(); }),
  C('Red-mane rider', RD, { skin: SKIN[0], top: '#1e1c2c', pants: '#2a2640', bootH: 0.62, trim: '#ff3050', glove: '#16121f', farHand: [4, -29],
    mid(g) { tube(g, 'M-3.4 -42 L1 -33 L-2 -25', RD, 0.7); rr(g, -5.2, -28, 10.4, 2.4, 1, '#8a1c2c'); },
    hair(g, ph, o, x, y) { cap(g, x, y, '#e8304c', 2); for (let i = 0; i < 5; i++) strand(g, x - 4, y - 5 + i * 2, 20 - i * 1.6, 7 + i * 5, ph + i * 0.6, 3.4, ['#e8304c', '#ff5a5a', '#b81c3c'][i % 3], 2.8); },
    front(g) { oval(g, 7.4, -29.6, 6, 5.4, lin(g, 2, -35, 13, -24, ['#ff6a7a', '#8a1c34', '#2a0c18'])); line(g, 'M8 -31 L12.6 -29.4', '#bff6ff', 1.6); line(g, 'M-0.5 -40 L-1.6 -32 L5 -26.4', '#2c2a3c', 3.6); dot(g, 5.6, -26.4, 1.8, '#16121f'); } }),
  C('Fan dancer', MG, (ph) => ({ skin: SKIN[4], top: '#a01c5c', pants: '#3c0c30', stride: 5.5, sleeve: '#c82870', hand: [11, -40 + Math.sin(ph) * 2], farHand: [-9, -38 - Math.sin(ph) * 2], boot: '#ffd640',
    behind(g) { cloth(g, [-9, -40], [-7, -30], 12, 16, ph, '#d83884', '#ffd0e8', 2); },
    skirt(g) { fill(g, `M-5 -31 L5 -31 L${9 + Math.sin(ph) * 2} -7 L-10 -7 Z`, lin(g, -10, 0, 10, 0, ['#5a0c3c', '#a01c5c', '#e04a90'])); },
    mid(g) { rr(g, -5.6, -31, 11, 4, 1.4, '#ffd640'); },
    hair(g, p, o, x, y) { cap(g, x, y, '#1a0c20', 2); dot(g, x - 2, y - 7, 3.2, '#1a0c20'); strand(g, x - 4, y - 4, 12, 14, ph, 3, '#1a0c20'); line(g, `M${x - 6} ${y - 10} l7 4`, '#ffd640', 0.9); },
    front(g) { const y = -40 + Math.sin(ph) * 2; g.fillStyle = 'rgba(255,90,170,.55)'; g.beginPath(); g.moveTo(11, y); g.arc(11, y, 13, -1.45, 0.35); g.fill(); for (let i = 0; i < 6; i++) { const a = -1.45 + i * 0.36; line(g, `M11 ${y} L${11 + Math.cos(a) * 13} ${y + Math.sin(a) * 13}`, '#ffe0f4', 0.7); } rad(g, 17, y - 4, 14, MG, 0.45); } })),
  C('Spacer', CY, { skin: SKIN[3], top: '#e8ecf8', pants: '#b8c0dc', boot: '#e87a30', glove: '#e87a30', sole: '#7ff2ff', legW: 6.4, bootH: 0.5,
    behind(g, ph) { rr(g, -11, -43, 8, 16, 3, '#c8cce4'); rr(g, -10, -40, 4, 5, 1, '#00e5ff'); strand(g, -9, -29, 12, 10, ph, 1.8, '#e87a30', 3); },
    mid(g) { rr(g, -3, -37, 8, 6, 1.4, '#1c2448'); dot(g, -1, -34, 1, '#6dff8a'); dot(g, 2, -34, 1, '#ffd640'); oval(g, 0, -43, 7, 2.6, '#e87a30'); },
    hair(g, ph, o, x, y) { cap(g, x, y, '#2a1810'); g.fillStyle = 'rgba(140,225,255,.22)'; g.beginPath(); g.arc(x + 0.4, y - 0.6, 9.4, 0, TAU); g.fill(); g.strokeStyle = '#bff4ff'; g.lineWidth = 0.9; g.stroke(); line(g, `M${x - 5} ${y - 6} Q${x - 1} ${y - 9.4} ${x + 3} ${y - 8.4}`, 'rgba(255,255,255,.8)', 1.2); } }),
  C('Boombox braids', YL, { skin: SKIN[2], top: '#e8c020', pants: '#262a50', boot: '#f4f0ff', flare: 1.4, hand: [3, -46], sleeve: '#e8c020',
    mid(g, ph) { line(g, 'M-5 -30 h10', '#262a50', 2); txt(g, 'B', 1, -34, 6, '#262a50'); const b = Math.sin(ph * 2) * 0.5; rr(g, -17, -48 + b, 17, 11, 2.4, lin(g, 0, -48, 0, -37, ['#c4cfee', '#4a5480'])); for (const x of [-13, -4]) { dot(g, x, -42.5 + b, 3.4, '#16121f'); dot(g, x, -42.5 + b, 1.4, '#ff2bd6'); } line(g, 'M-14 -48 q5.5 -5 11 0', '#8a86b0', 1.2); rad(g, -9, -42, 14, MG, 0.4); },
    hair(g, ph, o, x, y) { cap(g, x, y, '#181018'); for (let i = 0; i < 3; i++) strand(g, x - 4, y - 2 + i * 2, 11 + i * 2, 17 + i * 3, ph + i, 2.2, i === 1 ? '#ffd640' : '#181018', 1.8); rr(g, x + 0.8, y - 2.4, 5.4, 2.8, 1.2, '#ff2bd6'); },
    front(g) { dot(g, 3, -46, 1.7, SKIN[2]); } }),
  C('Chrome bouncer', RD, { skin: SKIN[1], top: '#20202e', pants: '#181824', legW: 7, bootH: 0.6, glove: '#12121c', eye: RD, stride: 7.5,
    behind(g, ph) { cloth(g, [-4, -43], [-3, -26], 15, 12, ph, lin(g, -19, 0, -3, 0, ['#3a0c18', '#8a1c30']), '#ff6a7a', 2.4); },
    mid(g) { fill(g, 'M-6 -43 L5 -43 L7 -34 L1 -30 L-5 -34 Z', lin(g, -6, 0, 7, 0, ['#4a5070', '#c4cfee'])); tube(g, 'M-3 -38 L4 -38', RD, 0.7); rr(g, -6, -27, 12, 3.4, 1, '#0c0c14'); },
    hair(g, ph, o, x, y) { line(g, `M${x + 3} ${y - 4.6} Q${x - 5} ${y - 6.6} ${x - 4.6} ${y + 1}`, '#8a90b0', 1.6); line(g, `M${x - 4} ${y + 2} q4 5 8 3`, '#c4cfee', 2); },
    front(g) { oval(g, -1, -41, 5.4, 4.4, lin(g, -6, -45, 4, -37, ['#e8eefc', '#4a5480'])); dot(g, -1, -41, 1.5, '#ff3050'); } }),
  C('Drone keeper', GR, { skin: SKIN[0], top: '#2c6c5c', pants: '#20343c', trim: '#7dffb0', bootH: 0.5, hand: [10, -37],
    behind(g, ph, o) { longCoat(g, ph, o, 13, 17, -13); },
    mid(g, ph, o) { coatFront(g, o, -14); rr(g, -3, -37, 5, 5, 1, '#0c2018'); dot(g, -0.5, -34.5, 1.2, '#6dff8a'); },
    hair(g, ph, o, x, y) { cap(g, x, y, '#b8e8ff'); strand(g, x - 4.4, y - 4, 20, 9, ph, 4, '#b8e8ff', 2.8); strand(g, x - 4.4, y - 3, 15, 15, ph + 1.2, 2.6, '#7ad0f0', 2.4); dot(g, x - 4.4, y - 4, 1.8, '#6dff8a'); },
    front(g, ph) { for (const [x, y, k] of [[17, -52, 0], [-17, -60, 2.4]]) { const dy = Math.sin(ph + k) * 2; oval(g, x, y - 3.6 + dy, 6, 1.2, 'rgba(190,220,255,.6)'); oval(g, x, y + dy, 4.4, 3, lin(g, x, y - 3, x, y + 3, ['#e8eefc', '#5a6488'])); dot(g, x + 1.6, y + dy, 1.3, '#6dff8a'); rad(g, x, y + dy, 9, GR, 0.7); } } }),
  C('Fox-mask wanderer', OR, { skin: SKIN[4], top: '#ece6f4', pants: '#8a1c2c', sleeve: '#ece6f4', stride: 7, boot: '#2a1c18',
    behind(g, ph) { cloth(g, [-3, -41], [-1, -13], 17, 13, ph, lin(g, -20, 0, -2, 0, ['#8a84a8', '#f4f0fc']), '#ff5a3c', 2.8); strand(g, -4, -27, 18, 15, ph + 1, 3, '#ff5a3c', 3); },
    skirt(g) { fill(g, 'M-5 -29 L5 -29 L8 -11 L-7 -11 Z', lin(g, -8, 0, 8, 0, ['#5a0c1c', '#a8243c'])); },
    mid(g) { line(g, 'M-3 -43 L2 -33 L5 -42', '#ff5a3c', 1.4); rr(g, -5.4, -30, 10.8, 3.6, 1, '#201828'); },
    hair(g, ph, o, x, y) { cap(g, x, y, '#e8e4f4', 2.6); strand(g, x - 4, y, 12, 12, ph, 3.4, '#e8e4f4'); fill(g, `M${x} ${y - 4} L${x - 1} ${y - 12} L${x + 3} ${y - 6} L${x + 6} ${y - 10} L${x + 6.4} ${y - 2} L${x + 9} ${y + 2} L${x + 3} ${y + 4} Q${x} ${y + 1} ${x} ${y - 4} Z`, '#fdfaff'); line(g, `M${x + 2} ${y - 1.6} l3 .6`, '#d8203c', 1.2); line(g, `M${x + 1.4} ${y - 6} l1.6 2`, '#d8203c', 1); dot(g, x + 8.4, y + 1.6, 0.9, '#2a1420'); } }),
  C('Night medic', GR, { skin: SKIN[2], top: '#e4f0ec', pants: '#2c4c50', cyberArm: 'one', trim: '#3aff9a', hand: [10, -27],
    behind(g, ph, o) { longCoat(g, ph, o, 16, 19, -11); },
    mid(g, ph, o) { coatFront(g, o, -12); rr(g, -2.4, -39, 3, 8, 0.6, '#1ec878'); rr(g, -4.9, -36.5, 8, 3, 0.6, '#1ec878'); },
    hair(g, ph, o, x, y) { cap(g, x, y, '#3a1c14', 1.6); dot(g, x - 4.6, y - 3, 3.2, '#3a1c14'); line(g, `M${x - 1} ${y - 1.4} L${x + 5} ${y - 1.6}`, '#7dffb0', 1); },
    front(g) { rr(g, 5, -26, 13, 10, 2, lin(g, 5, -26, 18, -16, ['#f4fcf8', '#7ab8a0'])); line(g, 'M8.6 -26 q3 -4 6 0', '#2c4c50', 1.4); rr(g, 10.4, -23.6, 2.4, 6, 0.4, '#1ec878'); rr(g, 8.6, -21.8, 6, 2.4, 0.4, '#1ec878'); rad(g, 11, -21, 11, GR, 0.4); } }),
  C('Cat-ear streamer', VI, (ph) => ({ skin: SKIN[0], top: '#7a4ae0', pants: '#241844', sleeve: '#9a6af4', flare: 2.4, hand: [10, -36], boot: '#ff6ac8', bootH: 0.6,
    behind(g) { strand(g, -4, -25, 18, -13, ph, 4.6, '#9a6af4', 3.4); },
    mid(g) { rr(g, -4, -34, 8, 5, 2, '#4a2a9a'); txt(g, '=^', 0, -31.6, 4.6, '#ff9ae8'); },
    hair(g, p, o, x, y) { cap(g, x, y, '#ff9ae8', 2.8); strand(g, x - 4, y + 1, 9, 13, ph, 4, '#ff9ae8'); for (const dx of [-3.4, 2]) { fill(g, `M${x + dx - 2.4} ${y - 5} L${x + dx} ${y - 12} L${x + dx + 2.8} ${y - 5.6} Z`, '#4a2a9a'); fill(g, `M${x + dx - 0.8} ${y - 6} L${x + dx} ${y - 9.4} L${x + dx + 1.2} ${y - 6.2} Z`, '#ff6ac8'); } dot(g, x - 2, y + 0.4, 2.2, '#00e5ff'); },
    front(g) { const y = -43 + Math.sin(ph) * 1.5; rr(g, 15, y, 13, 9, 1.6, 'rgba(90,220,255,.35)'); line(g, `M17 ${y + 2.4} h8 M17 ${y + 4.6} h6 M17 ${y + 6.8} h9`, 'rgba(220,250,255,.9)', 0.8); dot(g, 26, y + 2, 1.2, '#ff4a66'); rad(g, 21, y + 4, 12, CY, 0.35); } })),
];

// ---------------------------------------------------------------- shopfronts
// Sized for the citizens (~64 px): doors they can walk through. Origin = bottom-left; every shop is a one-off.
const SHOP_H = 86;
const win = (g, x, y, w, h, a, b) => { rr(g, x, y, w, h, 2, lin(g, 0, y, 0, y + h, [a, b])); g.strokeStyle = '#0a0814'; g.lineWidth = 2; g.strokeRect(x, y, w, h); };
const glare = (g, x, y, w, h) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = 'rgba(255,255,255,.07)'; g.beginPath(); g.moveTo(x + w * 0.2, y); g.lineTo(x + w * 0.42, y); g.lineTo(x + w * 0.12, y + h); g.lineTo(x - w * 0.1, y + h); g.fill(); g.restore(); };
const door = (g, x, col, glow) => { rr(g, x, -62, 26, 62, 2, '#0c0a18'); rr(g, x + 3, -59, 20, 59, 1, lin(g, 0, -59, 0, 0, [`rgba(${glow},.5)`, `rgba(${glow},.14)`])); line(g, `M${x + 13} -59 L${x + 13} -1`, '#0c0a18', 1.6); line(g, `M${x + 10} -30 v8 M${x + 16} -30 v8`, col, 1.6); };
function sign(g, w, text, rgb, font) {
  rr(g, 4, -83, w - 8, 17, 3, '#0b0716'); g.strokeStyle = `rgba(${rgb},.85)`; g.lineWidth = 1.3; g.strokeRect(6, -81, w - 12, 13);
  rad(g, w / 2, -74, w * 0.45, rgb, 0.22); txt(g, text, w / 2, -74.2, 10.5, `rgb(${rgb})`, font || Text.font, w - 16);
}
const bowl = (g, x, y) => { fill(g, `M${x - 5} ${y - 4} h10 q-1 5 -5 5 q-4 0 -5 -5 Z`, '#e8e2f4'); line(g, `M${x - 5} ${y - 4} h10`, '#d8283c', 1.2); };
const SHOPS = [
  { w: 124, draw(g) { sign(g, 124, 'ラーメン 龍', OR); win(g, 8, -64, 78, 38, '#ffd890', '#b8582c');
    dot(g, 30, -43, 6, '#3a1c24'); rr(g, 21, -38, 18, 13, 5, '#3a1c24'); rr(g, 24, -53, 12, 5, 2, '#f4ead4'); for (const x of [56, 72]) { rr(g, x - 5, -34, 10, 8, 2, '#5a2a28'); line(g, `M${x} -37 q-4 -4 0 -9`, 'rgba(255,240,220,.7)', 1.2); }
    for (let i = 0; i < 5; i++) { rr(g, 9 + i * 15.4, -65, 13.8, 17, 2, i % 2 ? '#8a1c30' : '#b8283c'); } txt(g, 'う', 16, -56, 8, '#ffe0c0'); txt(g, 'ま', 47, -56, 8, '#ffe0c0'); txt(g, 'い', 78, -56, 8, '#ffe0c0');
    rr(g, 4, -27, 86, 5, 1, '#8a5030'); rr(g, 8, -22, 78, 22, 1, '#3a1c1c'); for (const x of [20, 47, 74]) { oval(g, x, -17, 8, 3, '#c8803c'); line(g, `M${x} -15 L${x} 0`, '#6a4a30', 2.4); }
    bowl(g, 24, -27); bowl(g, 62, -27); oval(g, 92, -56, 6, 8.5, '#ff5a3c'); rad(g, 92, -56, 20, OR, 0.55); line(g, 'M92 -66 v-4 M89 -56 h6', '#ffd88a', 1); door(g, 94, '#ffb060', OR); } },
  { w: 118, draw(g) { sign(g, 118, 'PIXEL PIT', MG); win(g, 6, -64, 76, 64, '#2a1250', '#120826');
    for (const [x, c] of [[11, CY], [35, YL], [59, GR]]) { fill(g, `M${x} 0 v-38 l3 -10 h15 l2 10 v38 Z`, '#2c2650'); rr(g, x + 3, -44, 14, 13, 1, `rgba(${c},.85)`); rad(g, x + 10, -38, 17, c, 0.45); rr(g, x + 2, -29, 16, 4, 1, '#4a4478'); dot(g, x + 7, -29, 1.6, '#ff4a66'); dot(g, x + 13, -28, 1.2, '#fff'); rr(g, x + 5, -19, 10, 8, 1, '#171230'); line(g, `M${x + 6} -41 h5 m2 4 h3 m-9 3 h4`, '#0c0a18', 1.4); }
    tube(g, 'M8 -61 L30 -52 L52 -61 L80 -52', MG, 1); glare(g, 6, -64, 76, 64); door(g, 87, '#ff6ae0', MG); } },
  { w: 120, draw(g) { sign(g, 120, 'CHROME CLINIC', GR); win(g, 36, -64, 78, 56, '#bfeee0', '#3a8c8c');
    line(g, 'M50 -50 L56 -36 L52 -20', '#e8eefc', 5.5); dot(g, 56, -36, 3.4, '#00b8d8'); line(g, 'M52 -20 l-4 6 m4 -6 v8 m0 -8 l4 6', '#8a94b8', 1.8); line(g, 'M74 -56 L72 -34 L78 -14 h6', '#c4cfee', 5); dot(g, 72, -34, 3.2, '#ff2bd6');
    oval(g, 99, -44, 9, 10, '#e8e6fa'); rr(g, 95, -47, 12, 4, 2, '#00e5ff'); rr(g, 93, -33, 12, 6, 2, '#8a86b0'); rr(g, 40, -12, 70, 4, 1, '#245a60'); glare(g, 36, -64, 78, 56);
    rr(g, 36, -8, 78, 8, 1, '#122c34'); door(g, 6, '#8affc0', GR); rr(g, 15, -55, 8, 18, 1, '#3aff9a'); rr(g, 10, -50, 18, 8, 1, '#3aff9a'); rad(g, 19, -46, 18, GR, 0.45); } },
  { w: 104, draw(g) { sign(g, 104, 'AUTOMAT 24', CY);
    for (const [x, a, b] of [[7, '#e8486a', '#6a1c38'], [39, '#3ad0c8', '#125060'], [71, '#7a6ae0', '#2a2064']]) { rr(g, x, -62, 27, 62, 3, lin(g, x, 0, x + 27, 0, [a, b])); rr(g, x + 3, -58, 18, 38, 1, '#d8f4ff'); for (let r = 0; r < 4; r++) { line(g, `M${x + 3} ${-49 + r * 9.5} h18`, '#4a6a80', 1); for (let c = 0; c < 4; c++) rr(g, x + 4.6 + c * 4.2, -56.5 + r * 9.5, 2.8, 7, 1, ['#ff4a66', '#ffd640', '#2ad0c8', '#b478ff', '#6dff8a'][(r * 3 + c + x) % 5]); } rr(g, x + 22.5, -50, 2.8, 9, 1, '#ffe27a'); rr(g, x + 4, -14, 18, 8, 2, '#0c0a18'); rad(g, x + 12, -40, 24, CY, 0.2); } } },
  { w: 132, draw(g) { sign(g, 132, 'NEON TAP 酒', VI); win(g, 7, -64, 90, 44, '#4a2060', '#1c0c30');
    for (const y of [-50, -36]) { line(g, `M12 ${y} h80`, '#c89050', 1.8); for (let i = 0; i < 11; i++) { const x = 16 + i * 7.2, c = ['#6dffc8', '#ffb040', '#ff5a8a', '#7ad0ff', '#d8a0ff'][(i * 3 + (y < -40 ? 1 : 0)) % 5], h = 7 + ((i * 7) % 5); rr(g, x - 2, y - h, 4, h, 1, c); rr(g, x - 0.8, y - h - 3, 1.6, 3, 0.4, c); } }
    rad(g, 52, -44, 50, VI, 0.25); rr(g, 4, -22, 96, 5, 1, '#d8a860'); rr(g, 7, -17, 90, 17, 1, '#2a1438'); for (let i = 0; i < 8; i++) line(g, `M${13 + i * 11} -15 v13`, 'rgba(255,255,255,.1)', 2.4);
    for (const x of [24, 52, 80]) { oval(g, x, -13, 7, 2.6, '#b8487a'); line(g, `M${x} -11 V0 M${x - 5} -3 h10`, '#8a86b0', 1.8); } glare(g, 7, -64, 90, 44); door(g, 102, '#d8a0ff', VI); } },
  { w: 116, draw(g) { sign(g, 116, 'FIX-IT 電器', YL); win(g, 6, -64, 78, 64, '#2c2418', '#141018');
    const tv = (x, y, w, h, c) => { rr(g, x, y, w, h, 3, '#8a7c68'); rr(g, x + 2.5, y + 2.5, w - 8, h - 5, 2, `rgb(${c})`); dot(g, x + w - 3, y + 5, 1.2, '#2a2018'); dot(g, x + w - 3, y + 10, 1.2, '#2a2018'); rad(g, x + w / 2, y + h / 2, w, c, 0.3); for (let k = y + 4; k < y + h - 3; k += 3) line(g, `M${x + 3} ${k} h${w - 9}`, 'rgba(0,0,0,.25)', 0.8); };
    tv(10, -24, 30, 22, CY); tv(44, -20, 24, 18, MG); tv(14, -45, 24, 19, GR); tv(42, -43, 34, 21, YL); tv(24, -61, 22, 15, RD); line(g, 'M70 -64 q6 20 -2 34 q-6 12 8 26', '#c84a60', 1.2); line(g, 'M52 -64 q-4 12 8 19', '#4a8ac8', 1.2); glare(g, 6, -64, 78, 64); door(g, 87, '#ffd640', YL); } },
  { w: 112, draw(g) { sign(g, 112, 'MOSS & BYTE', GR); win(g, 34, -64, 72, 64, '#1c4c40', '#0c201c'); tube(g, 'M38 -59 h64', '255,120,220', 1.4); rad(g, 70, -50, 46, MG, 0.18);
    for (const y of [-38, -12]) { line(g, `M36 ${y} h68`, '#8a6a48', 2); for (let i = 0; i < 4; i++) { const x = 45 + i * 17; fill(g, `M${x - 5} ${y - 8} h10 l-1.6 8 h-6.8 Z`, ['#c86a40', '#8a5a9a', '#4a7a9a', '#c8a050'][i]); const k = (i + (y < -20 ? 0 : 2)) % 4;
      if (k === 0) for (const [dx, dy] of [[-4, -12], [0, -16], [4, -12], [0, -10]]) oval(g, x + dx, y + dy, 3.6, 5, '#4ad870', dx / 8);
      else if (k === 1) { for (const dx of [-5, -2, 2, 5]) line(g, `M${x} ${y - 8} q${dx} -6 ${dx * 1.6} -13`, '#6ae890', 1.6); }
      else if (k === 2) { line(g, `M${x} ${y - 8} v-10`, '#3a8a50', 1.4); dot(g, x, y - 19, 3.6, '#ff6ac8'); dot(g, x, y - 19, 1.3, '#ffe27a'); oval(g, x - 3, y - 12, 3, 1.6, '#4ad870', 0.5); }
      else { dot(g, x - 2.5, y - 12, 4.6, '#2a9a5a'); dot(g, x + 3, y - 14, 5, '#3ab868'); dot(g, x, y - 18, 3.4, '#6ae890'); } } }
    glare(g, 34, -64, 72, 64); door(g, 5, '#8affc0', GR); } },
  { w: 118, draw(g) { sign(g, 118, 'SYNTH//WEAR', MG); win(g, 6, -64, 80, 64, '#3c1850', '#180a28'); rad(g, 46, -50, 50, MG, 0.2);
    const man = (x, a, b, hem) => { dot(g, x, -51, 4.4, '#e8e6fa'); line(g, `M${x} -47 v4`, '#e8e6fa', 2.4); fill(g, `M${x - 7} -43 Q${x} -46 ${x + 7} -43 L${x + 4} -30 L${x + hem} -13 L${x - hem} -13 L${x - 4} -30 Z`, lin(g, x - 8, 0, x + 8, 0, [b, a])); line(g, `M${x - 3} -13 v9 M${x + 3} -13 v9`, '#c4c0e0', 1.8); oval(g, x, -3, 9, 2.4, '#6a5a90'); };
    man(22, '#ff5a8a', '#8a1c48', 9); man(46, '#2ad0d8', '#104a68', 6); man(70, '#ffd640', '#a8601c', 11); line(g, 'M41 -40 L52 -22', '#d8f8ff', 1.2); tube(g, 'M10 -61 h72', CY, 0.9); glare(g, 6, -64, 80, 64); door(g, 89, '#ff9ae8', MG); } },
  { w: 112, draw(g) { sign(g, 112, 'パチンコ ★ 777', RD); win(g, 6, -64, 74, 64, '#5a1420', '#24080e');
    for (const x of [11, 34, 57]) { rr(g, x, -56, 20, 52, 4, lin(g, x, 0, x + 20, 0, ['#e8e4f4', '#8a86a8'])); dot(g, x + 10, -41, 8.4, '#1a1030'); for (let i = 0; i < 9; i++) dot(g, x + 10 + Math.cos(i * 2.4) * (2 + (i % 3) * 2), -41 + Math.sin(i * 2.4) * (2 + (i % 3) * 2), 0.9, '#ffe27a'); rr(g, x + 3, -30, 14, 7, 1, '#ff3050'); txt(g, '777', x + 10, -26.4, 6, '#fff'); rr(g, x + 2, -19, 16, 5, 2, '#4a4468'); rad(g, x + 10, -41, 18, YL, 0.3); }
    for (let i = 0; i < 11; i++) dot(g, 10 + i * 6.8, -60.5, 1.6, i % 2 ? '#fff3b0' : '#ff8a40'); glare(g, 6, -64, 74, 64); door(g, 83, '#ff8a90', RD); } },
  { w: 110, draw(g) { sign(g, 110, 'CAPSULE ∞ INN', CY); rr(g, 36, -64, 69, 64, 2, '#c8cce4');
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) { const x = 40 + c * 32, y = -61 + r * 20; rr(g, x, y, 29, 17, 6, '#4a4a70'); const on = (r + c * 2) % 3 !== 1; rr(g, x + 2.5, y + 2.5, 24, 12, 4, on ? lin(g, 0, y, 0, y + 17, ['#fff0c4', '#e8985a']) : '#17142c'); if (on) { rr(g, x + 5, y + 9, 15, 4.6, 2, '#3a6a9a'); dot(g, x + 21, y + 9, 2.8, '#3a2038'); } }
    door(g, 5, '#7ff2ff', CY); } },
  { w: 120, draw(g) { sign(g, 120, '寿司 KAITEN', RD); win(g, 7, -64, 79, 42, '#e8f4ec', '#8ab8a8');
    dot(g, 46, -47, 5.6, '#2a2438'); rr(g, 37, -42, 18, 20, 5, '#f4f0fa'); rr(g, 40, -55, 12, 4, 1, '#1c4c8c'); line(g, 'M12 -58 h22 M60 -58 h20', '#2a6a5a', 1.4); oval(g, 22, -52, 8, 4, '#e86a50'); fill(g, 'M29 -52 l7 -4 v8 Z', '#e86a50'); dot(g, 18, -53, 1, '#fff');
    rr(g, 4, -27, 85, 7, 2, '#8a8aa8'); for (let i = 0; i < 6; i++) { const x = 13 + i * 13.6; oval(g, x, -27.5, 6, 1.8, ['#ff4a66', '#ffd640', '#2ad0c8'][i % 3]); rr(g, x - 3.6, -32, 7.2, 4, 1.6, '#fdfaf0'); rr(g, x - 3.6, -33.4, 7.2, 2.2, 1, ['#ff7a5a', '#ffb040', '#e8486a', '#f4e070'][i % 4]); }
    rr(g, 7, -20, 79, 20, 1, '#6a3a2c'); for (let i = 0; i < 9; i++) line(g, `M${12 + i * 8.6} -18 v16`, 'rgba(0,0,0,.28)', 1.4); glare(g, 7, -64, 79, 42); door(g, 90, '#ff9a8a', RD); } },
  { w: 108, draw(g) { sign(g, 108, 'INK & CIRCUIT', VI); win(g, 34, -64, 68, 64, '#241238', '#10081c');
    for (const [x, y, w, h] of [[39, -59, 17, 22], [60, -56, 20, 17], [84, -60, 14, 24]]) { rr(g, x, y, w, h, 1, '#d8ccb0'); g.strokeStyle = '#5a3c28'; g.lineWidth = 1; g.strokeRect(x, y, w, h); }
    line(g, 'M43 -42 q4 -14 9 -8 q-8 4 -1 11', '#8a1c30', 1.4); dot(g, 70, -47.5, 5, '#2a3c6c'); line(g, 'M63 -47.5 h14 M70 -54 v13', '#2a3c6c', 1); line(g, 'M87 -55 l8 5 l-8 5 l8 5', '#1c5c50', 1.4);
    line(g, 'M46 -14 h28 l12 -12', '#b8487a', 7); line(g, 'M56 -10 V0 M74 -10 V0', '#8a86b0', 2.4); line(g, 'M96 -30 L86 -34 L80 -22', '#c4cfee', 2.2); dot(g, 80, -22, 2, '#00e5ff'); rad(g, 80, -22, 12, CY, 0.6); tube(g, 'M37 -33 h18', VI, 1); glare(g, 34, -64, 68, 64); door(g, 5, '#d8a0ff', VI); } },
];
// pre-rendered once per shop, with the pillar trim and doorstep light that seat it into the tower
function drawShop(g, i, x, y) {
  const s = SHOPS[i];
  rr(g, x - 3, y - SHOP_H, s.w + 6, SHOP_H, 3, '#100c1e'); rr(g, x - 3, y - SHOP_H, s.w + 6, 2.4, 1, '#3c3466'); rr(g, x - 3, y - 66, s.w + 6, 3, 1, '#241e42');
  g.save(); g.translate(x, y); s.draw(g); g.restore();
  rr(g, x - 5, y - SHOP_H, 5, SHOP_H, 1, '#1c1834'); rr(g, x + s.w, y - SHOP_H, 5, SHOP_H, 1, '#1c1834'); rr(g, x - 3, y - 2, s.w + 6, 2, 0, '#3a3460');
}

// ---------------------------------------------------------------- baked sprites
// ground stride (for walk speed) and gait of the citizens that differ from the default
const GAIT = { 'Neon geisha': 4.5, 'Halo monk': 6.5, 'Veiled oracle': 5, 'Old-timer, chrome leg': 6, 'Exo-frame porter': 7, 'Hooded scavenger': 7.5, 'Fan dancer': 5.5, 'Chrome bouncer': 7.5, 'Fox-mask wanderer': 7, 'Blade sprinter': 11, 'Glow skater': 11 };
const FRAMES = 32, COLS = 8, boxes = [];
// each citizen's sprite cell is trimmed to what that citizen actually reaches over a whole walk cycle (saves memory)
function boxOf(i) {
  if (boxes[i]) return boxes[i];
  const W = 150, H = 124, OX = 72, OY = 108, c = canvas(W, H), g = c.getContext('2d', { willReadFrequently: true });
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let k = 0; k < 8; k++) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(1, 0, 0, 1, OX, OY); WALK[i].draw(g, k / 8 * TAU);
    const d = g.getImageData(0, 0, W, H).data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 14) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  c.width = c.height = 0;
  x0 -= 3; y0 -= 3; x1 += 3; y1 += 3; // room for the rim light and in-between poses
  return (boxes[i] = { w: x1 - x0, h: y1 - y0, ox: OX - x0, oy: OY - y0 });
}
let scratch = null;
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
// every citizen gets one atlas of walk frames, allocated up front and filled a few cells at a time
const citizenAtlas = (i, z) => { const box = boxOf(i), W = Math.ceil(box.w * z), H = Math.ceil(box.h * z); return { c: canvas(W * COLS, H * Math.ceil(FRAMES / COLS)), W, H, box: { w: W / z, h: H / z, ox: box.ox, oy: box.oy }, done: [] }; };
// one walk frame: the figure with a neon rim peeking out behind it
function citizenFrame(i, frame, z, atlas) {
  const w = WALK[i], { W, H } = atlas;
  // one pair of work canvases, big enough for any citizen (cells differ in size, these are never resized)
  const SW = Math.ceil(150 * z), SH = Math.ceil(124 * z);
  if (!scratch || scratch[0].width !== SW || scratch[0].height !== SH) scratch = [canvas(SW, SH), canvas(SW, SH)];
  const [fc, tc] = scratch, fg = fc.getContext('2d'), tg = tc.getContext('2d');
  fg.setTransform(1, 0, 0, 1, 0, 0); fg.clearRect(0, 0, SW, SH); fg.setTransform(z, 0, 0, z, boxOf(i).ox * z, boxOf(i).oy * z); w.draw(fg, frame / FRAMES * TAU);
  tg.globalCompositeOperation = 'source-over'; tg.clearRect(0, 0, SW, SH); tg.drawImage(fc, 0, 0); tg.globalCompositeOperation = 'source-in'; tg.fillStyle = `rgb(${w.rim})`; tg.fillRect(0, 0, SW, SH);
  const g = atlas.c.getContext('2d'), x = (frame % COLS) * W, y = Math.floor(frame / COLS) * H;
  g.save(); g.beginPath(); g.rect(x, y, W, H); g.clip(); g.drawImage(tc, 0, 0, W, H, x - 1.3 * z, y - 0.7 * z, W, H); g.drawImage(fc, 0, 0, W, H, x, y, W, H); g.restore();
  atlas.done[frame] = true;
}
const BIG = { up: 48, down: 56 };
function vehicleSprite(i, dir, z) {
  const v = VEH[i], hw = v.len / 2 + 34, c = canvas(hw * 2 * z, (BIG.up + BIG.down) * z), g = c.getContext('2d');
  const paint = () => { g.setTransform(z * dir, 0, 0, z, hw * z, BIG.up * z); v.draw(g); };
  return { c, paint, ox: hw, oy: BIG.up, w: hw * 2, h: BIG.up + BIG.down };
}
function trailSprite() {
  const c = canvas(96, 6), g = c.getContext('2d'); g.fillStyle = lin(g, 0, 0, 96, 0, ['rgba(255,43,74,0)', 'rgba(255,43,74,.6)']); g.beginPath(); g.moveTo(0, 3); g.lineTo(96, 0.5); g.lineTo(96, 5.5); g.fill(); return c;
}
return {
  vehicles: VEH.map((v) => ({ name: v.name, len: v.len })), vehicleSprite, trailSprite,
  citizens: WALK.map((w) => ({ name: w.name, stride: GAIT[w.name] || 8.5, wide: !!w.wide })), citizenAtlas, citizenFrame, FRAMES,
  shops: SHOPS.map((s) => ({ w: s.w })), drawShop, SHOP_H,
};
})();
