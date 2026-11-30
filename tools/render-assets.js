// Renders the watch face images (flag background + preview) with Playwright.
// Usage: node tools/render-assets.js
const { chromium } = require('playwright');
const path = require('path');

const OUT = path.join(__dirname, '..', 'app', 'src', 'main', 'res', 'drawable-nodpi');

// Progress Pride flag (Daniel Quasar, 2018), drawn 900x600.
const FLAG = `
 <rect y="0" width="900" height="100" fill="#E40303"/><rect y="100" width="900" height="100" fill="#FF8C00"/>
 <rect y="200" width="900" height="100" fill="#FFED00"/><rect y="300" width="900" height="100" fill="#008026"/>
 <rect y="400" width="900" height="100" fill="#24408E"/><rect y="500" width="900" height="100" fill="#732982"/>
 <polygon points="150,0 450,300 150,600 -400,600 -400,0" fill="#000"/>
 <polygon points="75,0 375,300 75,600 -400,600 -400,0" fill="#613915"/>
 <polygon points="0,0 300,300 0,600 -400,600 -400,0" fill="#5BCEFA"/>
 <polygon points="-75,0 225,300 -75,600 -400,600 -400,0" fill="#F5A9B8"/>
 <polygon points="-150,0 150,300 -150,600 -400,600 -400,0" fill="#FFF"/>`;

// 450x450 background: flag scaled to the face height, chevron tip left of centre,
// with a soft dark glow behind the time so white digits stay readable.
const background = `
<svg xmlns="http://www.w3.org/2000/svg" width="450" height="450" viewBox="0 0 450 450">
 <defs><radialGradient id="g" cx="0.5" cy="0.5" r="0.5">
  <stop offset="0" stop-color="#000" stop-opacity="0.42"/>
  <stop offset="0.6" stop-color="#000" stop-opacity="0.25"/>
  <stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>
 <g transform="translate(-80,0) scale(0.75)">${FLAG}</g>
 <ellipse cx="260" cy="235" rx="190" ry="105" fill="url(#g)"/>
</svg>`;

// Preview = background + sample time/date, clipped to a circle.
const preview = (bg) => `
<svg xmlns="http://www.w3.org/2000/svg" width="450" height="450" viewBox="0 0 450 450">
 <clipPath id="c"><circle cx="225" cy="225" r="225"/></clipPath>
 <g clip-path="url(#c)"><image href="${bg}" width="450" height="450"/>
 <text x="260" y="242" fill="#fff" font-family="Roboto, Arial, sans-serif" font-size="96" font-weight="700" text-anchor="middle">10:08</text>
 <text x="260" y="298" fill="#fff" font-family="Roboto, Arial, sans-serif" font-size="30" font-weight="500" text-anchor="middle"
  stroke="#000" stroke-opacity=".55" stroke-width="4" style="paint-order:stroke">Mon 30</text></g>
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
