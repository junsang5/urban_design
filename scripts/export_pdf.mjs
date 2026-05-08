/**
 * A3 세로 포스터 PDF 직접 생성.
 *
 * 사용법:
 *   node scripts/export_pdf.mjs
 *
 * 옵션 (환경변수):
 *   URL=http://localhost:3000/poster   (대상)
 *   OUT=./오준상.pdf                    (출력)
 *   WAIT=25000                         (맵 로딩 대기 ms)
 */
import puppeteer from 'puppeteer';
import path from 'path';

const URL = process.env.URL || 'http://localhost:3000/poster';
const OUT = process.env.OUT || path.resolve(process.cwd(), '../오준상.pdf');
const WAIT = parseInt(process.env.WAIT || '25000', 10);
// puppeteer 가 번들 설치한 Linux Chrome 사용 (WSL 환경)
const CHROME = process.env.CHROME || `${process.env.HOME}/.cache/puppeteer/chrome/linux-147.0.7727.57/chrome-linux64/chrome`;

(async () => {
  console.log('▶ launching Chrome…');
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: CHROME,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--ignore-certificate-errors',
      // headless WebGL 을 software 렌더러로 구동 (WSL GPU 없음)
      '--enable-webgl',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--enable-features=Vulkan,UseSkiaRenderer',
      '--disable-gpu-sandbox',
    ],
  });
  try {
    const page = await browser.newPage();
    // A3 세로 = 297 × 420mm. Viewport 는 화면 렌더 기준.
    // deviceScaleFactor 3 → 3x 픽셀 밀도 (약 300dpi 수준 이미지 rasterization)
    await page.setViewport({ width: 1123, height: 1587, deviceScaleFactor: 3 });
    page.on('console', msg => {
      const t = msg.type();
      if (t === 'error' || t === 'warning') console.log(`[browser ${t}]`, msg.text().slice(0, 200));
    });
    page.on('pageerror', err => console.error('[pageerror]', err.message));
    page.on('requestfailed', req => console.error('[reqfail]', req.url().slice(0, 100), req.failure()?.errorText));

    console.log(`▶ loading ${URL}`);
    await page.goto(URL, { waitUntil: 'networkidle0', timeout: 90000 });
    console.log(`▶ waiting ${WAIT / 1000}s for maps & fonts…`);
    await new Promise(r => setTimeout(r, WAIT));

    // 포스터 컨테이너 로드 확인
    const hasPoster = await page.$('.poster-sheet');
    if (!hasPoster) throw new Error('.poster-sheet not found');
    console.log('▶ generating PDF (A3 portrait)…');
    await page.emulateMediaType('print');
    // 폰트 준비까지 대기
    await page.evaluate(() => document.fonts && document.fonts.ready);
    await page.pdf({
      path: OUT,
      format: 'A3',
      landscape: false,
      printBackground: true,
      preferCSSPageSize: true,  // @page 규칙 존중
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
      displayHeaderFooter: false,
      // tagged: 접근성 태그 — 고품질 메타데이터
      tagged: true,
      // 이미지는 손실 없는 PNG 로 embed
      omitBackground: false,
    });

    // 파일 사이즈 체크
    const fs = await import('fs');
    const sz = fs.statSync(OUT).size;
    console.log(`✅ PDF saved: ${OUT} (${(sz / 1024 / 1024).toFixed(2)} MB)`);
    if (sz > 50 * 1024 * 1024) console.warn('⚠️  50MB 초과 — Dropbox 업로드 제한');
  } finally {
    await browser.close();
  }
})();
