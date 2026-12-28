// Optional. Rebuild the checked-in profile cards with node render-cards.cjs.
// Normal portfolio generation with node render.mjs stays dependency-free.
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');
const asset = name => path.join(__dirname, 'assets', name);

async function build() {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined});
  try {
    const page = await browser.newPage({viewport:{width:1200,height:630}, deviceScaleFactor:1});
    await page.route('https://local.invalid/pretendard.woff2', route => route.fulfill({path:asset('PretendardVariable.woff2'), contentType:'font/woff2', headers:{'Access-Control-Allow-Origin':'*'}}));
    const logo = fs.readFileSync(asset('icon.svg'), 'utf8');
    for (const lang of ['en','ko']) {
      const t = require('./locales/' + lang + '.json');
      await page.setContent(`<!doctype html><html lang="${lang}"><meta charset="utf-8"><style>
      @font-face{font-family:Pretendard;src:url(https://local.invalid/pretendard.woff2) format('woff2');font-weight:45 920}
      body{margin:0;background:#eff4ff;color:#12162a;font-family:Pretendard,sans-serif;padding:66px 76px}
      header,footer{display:flex;align-items:center;gap:20px;font-size:33px;font-weight:750}
      svg{width:78px;height:78px}
      h1{font-size:105px;letter-spacing:-4px;font-weight:820;line-height:1.1;margin:80px 0 20px;white-space:nowrap}
      small{font-size:55px;margin-left:24px;font-weight:710;letter-spacing:-1px;color:#294ed4}
      p{color:#364267;font-size:41px;font-weight:530;letter-spacing:-.8px;margin:0}
      footer{font-size:28px;position:absolute;bottom:64px;left:76px;right:76px;border-top:2px solid #c6d4ee;padding-top:26px;color:#294ed4}
      footer span{margin-left:auto;letter-spacing:.5px;color:#445277;font-weight:520}
      .rings{position:absolute;right:66px;top:55px;display:flex;isolation:isolate}
      .rings i{width:94px;height:94px;background:#d1defd;border-radius:50%;margin-left:-24px;mix-blend-mode:multiply}
      .rings i:nth-child(2){background:#81a4fc}.rings i:last-child{background:#315de0}
      </style><body><header>${logo} DsLiner</header><div class="rings"><i></i><i></i><i></i></div>
      <h1>${lang==='ko'?'김현근':'Hyun-geun Kim'}<small>Ph.D.</small></h1><p></p>
      <footer>dsliner.github.io${lang==='ko'?'/ko/':'/'}<span>AI Research Briefing &nbsp; + &nbsp; DiskFerry</span></footer>
      </body></html>`);
      await page.locator('p').evaluate((el, value) => el.textContent = value, t.researchAreas);
      await page.evaluate(() => document.fonts.ready);
      if (!await page.evaluate(() => document.fonts.check('105px Pretendard'))) throw Error('Missing font');
      if (await page.locator('p').evaluate(p => p.offsetHeight > 62)) throw Error('Shorten the research areas on the ' + lang + ' card');
      await page.screenshot({path:asset('profile-' + lang + '.png')});
    }
  } finally { await browser.close(); }
}
build().catch(error => { console.error(error); process.exitCode = 1; });
