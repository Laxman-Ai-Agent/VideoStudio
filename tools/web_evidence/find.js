(async () => {
  const PHRASES = ["AI chip exports", "resolute measures", "advanced AI chips"];
  document.querySelectorAll('*').forEach(e => { const p = getComputedStyle(e).position; if ((p === 'fixed' || p === 'sticky') && e.tagName !== 'BODY') e.remove(); });
  document.querySelectorAll('[id*=cookie i],[class*=consent i],[class*=banner i]').forEach(e => e.remove());
  const h1 = document.querySelector('h1');
  window.scrollTo(0, h1.getBoundingClientRect().top + scrollY - 90);
  await new Promise(r => setTimeout(r, 1500));
  const box = (r) => ({ x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) });
  const hits = [];
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = tw.nextNode());) for (const ph of PHRASES) {
    const i = n.data.indexOf(ph); if (i < 0) continue;
    const rg = document.createRange(); rg.setStart(n, i); rg.setEnd(n, i + ph.length);
    const r = rg.getBoundingClientRect();
    if (r.width && r.top > 0 && r.bottom < 1300) hits.push({ phrase: ph, ...box(r), ctx: n.data.slice(0, 80) });
  }
  return JSON.stringify({ h1: box(h1.getBoundingClientRect()), title: h1.innerText, hits });
})()
