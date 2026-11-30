// Renders the watch face images (background + preview) with Playwright.
// Usage: node tools/render-assets.js
//
// Design: the Progress Pride flag turned 45° left and drawn straight in face
// coordinates (450x450). The rainbow runs as diagonal stripes; the chevron
// becomes an L-shaped corner whose black band crosses the exact centre, so the
// face mirrors along the bottom-left -> top-right diagonal. The Wear OS
// notification dot (left edge, 9 o'clock) lands on the black band.
const { chromium } = require('playwright');
const path = require('path');

const OUT = path.join(__dirname, '..', 'app', 'src', 'main', 'res', 'drawable-nodpi');

const RAINBOW = ['#E40303', '#FF8C00', '#FFED00', '#008026', '#24408E', '#732982'];
const CHEVRON = ['#000000', '#613915', '#5BCEFA', '#F5A9B8', '#FFFFFF']; // outside -> in

// Stripes are bands of (x + y); the yellow/green edge passes through the centre (450).
const BOUNDS = [-2000, 270, 360, 450, 540, 630, 3000];
const stripes = RAINBOW.map((c, i) => {
  const a = BOUNDS[i], b = BOUNDS[i + 1];
  return `<polygon points="${a + 600},-600 ${b + 600},-600 ${b - 1200},1200 ${a - 1200},1200" fill="${c}"/>`;
}).join('');

// Chevron corner: band width T, black band centred on the middle of the face,
// corner mirrored across the diagonal (CX = 450 - CY).
const T = 28, CY = 225 - T / 2, CX = 450 - CY;
const chevron = CHEVRON.map((c, i) =>
  `<rect x="-10" y="${CY + i * T}" width="${CX - i * T + 10}" height="600" fill="${c}"/>`).join('');

// Soft dark glow behind the time and the date so white text stays readable.
const glow = `
 <radialGradient id="g" cx="0.5" cy="0.5" r="0.5">
  <stop offset="0" stop-color="#000" stop-opacity="0.42"/>
  <stop offset="0.6" stop-color="#000" stop-opacity="0.25"/>
  <stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>`;
const glows = `
 <ellipse cx="225" cy="150" rx="200" ry="80" fill="url(#g)"/>
 <ellipse cx="324" cy="265" rx="95" ry="34" fill="url(#g)"/>`;

const background = `
<svg xmlns="http://www.w3.org/2000/svg" width="450" height="450" viewBox="0 0 450 450">
 <defs>${glow}</defs>${stripes}${chevron}${glows}
</svg>`;

// Preview = background + sample time/date (matching res/raw/watchface.xml), clipped round.
const preview = (bg) => `
<svg xmlns="http://www.w3.org/2000/svg" width="450" height="450" viewBox="0 0 450 450">
 <clipPath id="c"><circle cx="225" cy="225" r="225"/></clipPath>
 <g clip-path="url(#c)" fill="#fff" font-family="Roboto, Arial, sans-serif" font-weight="700">
  <image href="${bg}" width="450" height="450"/>
  <text x="225" y="190" font-size="112" text-anchor="middle">10:08</text>
  <text x="253" y="276" font-size="32">Mon 30</text></g>
</svg>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 450, height: 450 }, deviceScaleFactor: 1 });
  const shot = async (svg, file) => {
    await page.setContent(`<body style="margin:0;background:transparent">${svg}</body>`);
    await page.locator('svg').screenshot({ path: path.join(OUT, file), omitBackground: true });
  };
  await shot(background, 'flag.png');
  const bgData = 'data:image/svg+xml;base64,' + Buffer.from(background).toString('base64');
  await shot(preview(bgData), 'preview.png');
  await browser.close();
})();
