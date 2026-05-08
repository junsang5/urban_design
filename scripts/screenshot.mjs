import puppeteer from 'puppeteer';

const URL = process.env.URL || 'http://localhost:3000';
const OUT = process.env.OUT || 'screenshot.png';
const WIDTH = parseInt(process.env.W || '1920', 10);
const HEIGHT = parseInt(process.env.H || '1200', 10);
const WAIT = parseInt(process.env.WAIT || '10000', 10);

const WIN_CHROME = '/mnt/c/Program Files/Google/Chrome/Application/chrome.exe';

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: WIN_CHROME,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--ignore-certificate-errors',
    ],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: WIDTH, height: HEIGHT, deviceScaleFactor: 2 });
  page.on('console', msg => console.log('[browser]', msg.type(), msg.text().slice(0, 300)));
  page.on('pageerror', err => console.error('[pageerror]', err.message));
  page.on('requestfailed', req => console.error('[reqfail]', req.url(), req.failure()?.errorText));

  console.log('→ loading', URL);
  await page.goto(URL, { waitUntil: 'networkidle2', timeout: 60000 });
  console.log('→ waiting', WAIT, 'ms for layers');
  await new Promise(r => setTimeout(r, WAIT));
  await page.screenshot({ path: OUT, fullPage: false });
  console.log('→ saved', OUT);
  await browser.close();
})();
