const path = require('path');
const fs = require('fs');
const puppeteer = require(path.resolve(__dirname, '../.local-runtime/screenshotter/node_modules/puppeteer-core'));

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SCREENSHOT_DIR = path.resolve(__dirname, '../screenshots');

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function main() {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    defaultViewport: { width: 1440, height: 900, deviceScaleFactor: 1.5 },
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  const pageErrors = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));

  try {
    // 1. Home Page
    console.log('1. Visiting Home Page...');
    await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0', timeout: 20000 });
    await sleep(800);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '01-frontend-home.png'), fullPage: false });

    // 2. Catalog Page
    console.log('2. Visiting Catalog Page...');
    await page.goto('http://localhost:5173/catalog', { waitUntil: 'networkidle0', timeout: 20000 });
    await sleep(600);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '02-frontend-catalog.png'), fullPage: false });

    // 3. Book Detail Page (Atomic Habits - ID 1)
    console.log('3. Visiting Book Detail Page...');
    await page.goto('http://localhost:5173/books/1', { waitUntil: 'networkidle0', timeout: 20000 });
    await sleep(600);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '03-frontend-book-detail.png'), fullPage: false });

    // Click "Tambah ke Keranjang"
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find((b) =>
        b.textContent.includes('Tambah ke Keranjang')
      );
      if (btn) btn.click();
    });
    await sleep(400);

    // Add second book (Filosofi Teras - ID 2) for rich checkout summary
    await page.goto('http://localhost:5173/books/2', { waitUntil: 'networkidle0', timeout: 20000 });
    await sleep(400);
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find((b) =>
        b.textContent.includes('Tambah ke Keranjang')
      );
      if (btn) btn.click();
    });
    await sleep(400);

    // 4. Open Checkout & Perform Demo JWT Login
    console.log('4. Visiting Checkout & Demo JWT Login...');
    await page.goto('http://localhost:5173/checkout', { waitUntil: 'networkidle0', timeout: 20000 });
    await sleep(500);

    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find((b) =>
        b.textContent.includes('Login Demo JWT') || b.textContent.includes('Login JWT')
      );
      if (btn) btn.click();
    });
    await sleep(400);

    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find((b) =>
        b.textContent.includes('Masuk & Dapatkan Token JWT')
      );
      if (btn) btn.click();
    });
    await sleep(1000);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '04-frontend-checkout.png'), fullPage: false });

    // Submit Checkout -> creates Order + Payment -> navigates to /payment/:id
    console.log('5. Creating Order & Payment via Checkout...');
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find((b) =>
        b.textContent.includes('Buat Pesanan Sekarang')
      );
      if (btn) btn.click();
    });
    await page.waitForFunction(() => window.location.pathname.startsWith('/payment/'), { timeout: 15000 });
    await sleep(800);

    // Simulate Payment PAID
    console.log('6. Simulating Payment PAID & verifying Order sync...');
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find((b) =>
        b.textContent.includes('Simulasi Pembayaran Berhasil')
      );
      if (btn) btn.click();
    });
    await page.waitForFunction(
      () => document.body.innerText.includes('Pembayaran Sudah Lunas'),
      { timeout: 15000 }
    );
    await sleep(600);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '05-frontend-payment-paid.png'), fullPage: false });

    // 7. Order History Page
    console.log('7. Visiting Order History Page...');
    await page.goto('http://localhost:5173/orders', { waitUntil: 'networkidle0', timeout: 20000 });
    await sleep(700);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '06-frontend-orders.png'), fullPage: false });

    // 8. Swagger UI (OpenAPI 3.0)
    console.log('8. Visiting API Gateway Swagger UI...');
    await page.goto('http://localhost:3000/docs/', { waitUntil: 'networkidle0', timeout: 20000 });
    await sleep(1200);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '07-swagger-openapi.png'), fullPage: false });

    console.log('FRONTEND_VERIFICATION_COMPLETE. PageErrors:', pageErrors.length);
    if (pageErrors.length > 0) {
      console.error('PageErrors:', pageErrors);
      process.exitCode = 1;
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});
