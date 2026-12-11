// Paylaşım görseli (og-image.png) ve uygulama ikonlarını üretir.
// Kullanım: npm i @resvg/resvg-js  &&  node tools/make-images.cjs <font-klasörü>
// Font klasöründe statik TTF örnekleri beklenir (og-archivo-*.ttf, og-inter-*.ttf).
const { Resvg } = require("@resvg/resvg-js");
const fs = require("fs");
const path = require("path");

const out = path.join(__dirname, "..", "assets", "img");
const fontDir = process.argv[2] || ".";
const fontFiles = fs.readdirSync(fontDir).filter((f) => /^og-.*\.ttf$/.test(f)).map((f) => path.join(fontDir, f));

function render(svg, width, file) {
  const r = new Resvg(svg, { fitTo: { mode: "width", value: width }, font: { fontFiles, loadSystemFonts: false, defaultFontFamily: "OGBody" } });
  fs.writeFileSync(path.join(out, file), r.render().asPng());
  console.log("yazıldı:", file);
}

const mark = (s = 1) => `
  <g transform="scale(${s})">
    <circle r="22" fill="#ffc21a"/>
    <circle r="22" fill="none" stroke="#0e1013" stroke-width="3" stroke-dasharray="4.6 2.3"/>
    <circle r="13" fill="#0e1013"/>
    <circle r="5" fill="#ffc21a"/>
    <g fill="#ffc21a"><circle cx="0" cy="-8.5" r="1.6"/><circle cx="8.1" cy="-2.6" r="1.6"/><circle cx="5" cy="6.9" r="1.6"/><circle cx="-5" cy="6.9" r="1.6"/><circle cx="-8.1" cy="-2.6" r="1.6"/></g>
  </g>`;

let treads = "";
for (let i = 0; i < 44; i++) treads += `<path d="${i % 2 ? "M-9 -214 L9 -214 L6 -184 L-12 -184 Z" : "M-9 -214 L9 -214 L12 -184 L-6 -184 Z"}" transform="rotate(${(360 / 44) * i})"/>`;
let lugs = "";
for (let i = 0; i < 10; i++) { const a = (Math.PI * 2 * i) / 10; lugs += `<circle cx="${(Math.cos(a) * 40).toFixed(2)}" cy="${(Math.sin(a) * 40).toFixed(2)}" r="6.5"/>`; }

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="glow" cx="0.82" cy="0.45" r="0.55"><stop offset="0" stop-color="#ffc21a" stop-opacity=".28"/><stop offset="1" stop-color="#ffc21a" stop-opacity="0"/></radialGradient>
    <radialGradient id="rubber" r="0.5"><stop offset="0.62" stop-color="#2a2d33"/><stop offset="0.86" stop-color="#17191d"/><stop offset="1" stop-color="#0b0c0e"/></radialGradient>
    <radialGradient id="rimG" r="0.5" cx="0.42" cy="0.38"><stop offset="0" stop-color="#f4f2ec"/><stop offset="0.55" stop-color="#a9adb4"/><stop offset="1" stop-color="#5b5f66"/></radialGradient>
    <pattern id="haz" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="40" height="40" fill="#ffc21a"/><rect width="20" height="40" fill="#0e1013"/></pattern>
  </defs>
  <rect width="1200" height="630" fill="#0e1013"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <g transform="translate(950 330)">
    <circle r="212" fill="url(#rubber)"/>
    <g fill="#1c1e22" stroke="#33363d" stroke-width="1.5">${treads}</g>
    <circle r="128" fill="#0f1013"/><circle r="118" fill="url(#rimG)"/>
    <g fill="#2a2d33">${[0, 60, 120, 180, 240, 300].map((r) => `<ellipse cx="0" cy="-82" rx="14" ry="22" transform="rotate(${r})"/>`).join("")}</g>
    <circle r="56" fill="#c9ccd1"/><g fill="#3a3d44" stroke="#dcdfe4" stroke-width="1.5">${lugs}</g>
    <circle r="26" fill="#ffc21a"/><circle r="10" fill="#1a1c20"/>
  </g>
  <g transform="translate(92 104)">${mark(1.3)}</g>
  <text x="134" y="114" font-family="OGDisplay" font-size="30" fill="#f3f1ea" letter-spacing="1.5"><tspan fill="#ffc21a">UZMAN</tspan> OTO LASTİK</text>
  <text font-family="OGDisplay" font-size="86" fill="#f3f1ea" letter-spacing="-2">
    <tspan x="64" y="268">YÜK AĞIR,</tspan>
    <tspan x="64" y="358">YOL UZUN.</tspan>
    <tspan x="64" y="448" fill="#ffc21a">LASTİK BİZDE.</tspan>
  </text>
  <text x="66" y="512" font-family="OGBody" font-size="26" fill="#a4a8b0">Tır · Kamyon · Traktör · Her araç  —  Yunak / Konya  ·  7/24 açık</text>
  <rect x="0" y="590" width="1200" height="40" fill="url(#haz)"/>
</svg>`;

const icon = (size, pad, bg) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100">
  ${bg ? `<rect width="100" height="100" fill="${bg}"/>` : ""}
  <g transform="translate(50 50) scale(${(50 - pad) / 22})">${mark(1)}</g>
</svg>`;

render(og, 1200, "og-image.png");
render(icon(512, 2, null), 192, "icon-192.png");
render(icon(512, 2, null), 512, "icon-512.png");
render(icon(512, 18, "#0e1013"), 512, "icon-maskable-512.png");
render(icon(180, 12, "#0e1013"), 180, "apple-touch-icon.png");
