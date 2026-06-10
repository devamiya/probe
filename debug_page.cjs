const { chromium } = require('playwright');

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', err => console.error('PAGE ERROR:', err.message));
  
  console.log('Navigating...');
  try {
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle', timeout: 5000 });
    console.log('Navigated. Current Title:', await page.title());
    
    // Log all ids
    const ids = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('*')).map(el => el.id).filter(Boolean);
    });
    console.log('All element IDs on page:', ids);
  } catch (e) {
    console.error('Navigation error:', e.message);
  } finally {
    await browser.close();
  }
}

main();
