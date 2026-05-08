/**
 * writeup/writeup.md → A4 세로 PDF 직접 변환.
 * 외부 웹서버 필요 없음.
 *
 * 사용법: node scripts/export_writeup_pdf.mjs
 */
import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';
import { marked } from 'marked';

const ROOT = path.resolve(import.meta.dirname, '../..');
const MD_PATH = path.join(ROOT, 'writeup', 'writeup.md');
const OUT = process.env.OUT || path.join(ROOT, '오준상_설명.pdf');
const CHROME = process.env.CHROME || `${process.env.HOME}/.cache/puppeteer/chrome/linux-147.0.7727.57/chrome-linux64/chrome`;

const md = fs.readFileSync(MD_PATH, 'utf-8');
const htmlBody = marked.parse(md);

const html = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8" />
<title>Korea University Crater — 설명글</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/wanteddev/wanted-sans@latest/packages/wanted-sans/fonts/webfonts/static/split/WantedSans.min.css" />
<style>
@page { size: A4 portrait; margin: 18mm 20mm; }

:root {
  --fg: #2e2a26;
  --muted: #6b635b;
  --light: #8a807a;
  --accent: #dc5f50;
  --hairline: #d6cfc3;
}

* { box-sizing: border-box; }
html, body {
  margin: 0; padding: 0;
  font-family: 'Wanted Sans', 'Pretendard', system-ui, sans-serif;
  color: var(--fg);
  background: #fff;
  font-size: 10pt;
  line-height: 1.55;
  letter-spacing: -0.015em;
  font-feature-settings: 'ss01', 'ss02';
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.num { font-variant-numeric: tabular-nums; }

h1 {
  font-size: 20pt;
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.1;
  margin: 0 0 4mm 0;
}
h1 strong { color: var(--accent); font-weight: 700; }

h2 {
  font-size: 12pt;
  font-weight: 700;
  letter-spacing: -0.01em;
  margin: 8mm 0 2.5mm 0;
  padding-bottom: 1.5mm;
  border-bottom: 1px solid var(--hairline);
}

h3 {
  font-size: 10.5pt;
  font-weight: 600;
  margin: 5mm 0 1.5mm 0;
  color: var(--fg);
}

p { margin: 0 0 2.5mm 0; }
strong { font-weight: 700; }
em { font-style: italic; color: var(--muted); }

code {
  font-family: ui-monospace, 'SF Mono', Monaco, monospace;
  font-size: 9pt;
  background: #f5f2ec;
  padding: 0.5mm 1mm;
  border-radius: 1mm;
}

pre {
  background: #f5f2ec;
  padding: 3mm 4mm;
  border-radius: 2mm;
  font-family: ui-monospace, monospace;
  font-size: 8.5pt;
  line-height: 1.45;
  overflow-x: auto;
  margin: 0 0 4mm 0;
  white-space: pre-wrap;
  border-left: 2px solid var(--accent);
}
pre code { background: transparent; padding: 0; }

ul, ol { margin: 0 0 3mm 0; padding-left: 5mm; }
li { margin-bottom: 1mm; }

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 9pt;
  margin: 2mm 0 4mm 0;
}
th {
  text-align: left;
  font-weight: 600;
  padding: 1.5mm 2mm;
  border-bottom: 1.5px solid var(--fg);
  background: #f5f2ec;
  font-size: 8.5pt;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--muted);
}
td {
  padding: 1.2mm 2mm;
  border-bottom: 1px solid var(--hairline);
  vertical-align: top;
}

blockquote {
  margin: 3mm 0;
  padding: 2.5mm 4mm;
  border-left: 3px solid var(--accent);
  background: #faf6ef;
  font-style: italic;
  color: var(--muted);
}

hr {
  border: none;
  border-top: 1px solid var(--hairline);
  margin: 6mm 0;
}

/* 본문 마지막 출처 — 작은 글씨 */
p > em:only-child { font-size: 8.5pt; line-height: 1.5; }

/* 제목 블록 상단 */
h1:first-of-type { margin-top: 0; }

/* 페이지 구분 */
h2 { page-break-after: avoid; }
h3 { page-break-after: avoid; }
table, pre, blockquote { page-break-inside: avoid; }
</style>
</head>
<body>
${htmlBody}
</body>
</html>
`;

(async () => {
  console.log('▶ launching Chrome…');
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: CHROME,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
    ],
  });
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    // 폰트 준비까지 대기
    await page.evaluate(() => document.fonts && document.fonts.ready);
    await page.emulateMediaType('print');
    console.log('▶ generating PDF (A4 portrait)…');
    await page.pdf({
      path: OUT,
      format: 'A4',
      landscape: false,
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
      tagged: true,
    });
    const sz = fs.statSync(OUT).size;
    console.log(`✅ PDF saved: ${OUT} (${(sz / 1024).toFixed(1)} KB)`);
  } finally {
    await browser.close();
  }
})();
