// Uso: node capturar.js pagina.html  → genera pagina-1440.png y pagina-390.png (página completa)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  for (const f of process.argv.slice(2)) {
    for (const [w, h, sufijo] of [[1440, 900, '1440'], [390, 844, '390']]) {
      const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
      await p.goto('file://' + path.resolve(f));
      await p.waitForLoadState('networkidle');
      await p.evaluate(() => document.fonts.ready);
      await p.addStyleTag({ content: '.revela{opacity:1!important;transform:none!important;animation:none!important}.zoom-lento{animation:none!important}' });
      await p.screenshot({ path: f.replace('.html', `-${sufijo}.png`), fullPage: true });
      await p.close();
    }
  }
  await b.close();
})();
