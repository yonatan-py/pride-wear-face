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

// Stripes are bands of (x + y). The round face spans x+y = 132..768; six equal
// stripes of 106 fill it, with the yellow/green edge through the centre (450).
const BOUNDS = [-2000, 238, 344, 450, 556, 662, 3000];
const stripes = RAINBOW.map((c, i) => {
  const a = BOUNDS[i], b = BOUNDS[i + 1];
  return `<polygon points="${a + 600},-600 ${b + 600},-600 ${b - 1200},1200 ${a - 1200},1200" fill="${c}"/>`;
}).join('');

// Chevron corner: band width T, black band centred on the middle of the face,
// corner mirrored across the diagonal (CX = 450 - CY).
const T = 36, CY = 225 - T / 2, CX = 450 - CY;
const chevron = CHEVRON.map((c, i) =>
  `<rect x="-10" y="${CY + i * T}" width="${CX - i * T + 10}" height="600" fill="${c}"/>`).join('');

// Soft shadows behind the time and the date so white text stays readable:
// blurred rounded shapes roughly the size of the text, not round blobs.
const glow = `
 <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
  <feGaussianBlur stdDeviation="16"/></filter>
 <filter id="softSmall" x="-50%" y="-50%" width="200%" height="200%">
  <feGaussianBlur stdDeviation="10"/></filter>`;
const glows = `
 <rect x="70" y="112" width="310" height="76" rx="38" fill="#000" fill-opacity="0.38" filter="url(#soft)"/>
 <rect x="252" y="250" width="124" height="30" rx="15" fill="#000" fill-opacity="0.38" filter="url(#softSmall)"/>`;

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
