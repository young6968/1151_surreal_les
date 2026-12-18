/* 05 演示：在真實介面上，依之前的操作錄影（5 組照片）自動重播，不連網、不用現場操作 */
(() => {
  const BASE = 'projects/surreal-lens/';
  let page, phone, frame, inner, cur;
  const refresh = () => { page = document.getElementById('p-v9'); phone = document.getElementById('v9Phone'); frame = document.getElementById('v9Frame'); inner = frame && frame.parentElement; cur = document.getElementById('fakeCursor'); return !!(page && phone && frame && cur); };
  if (!refresh()) return;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let token = 0, running = false, htmlCache = null, inputs = null, visible = false, doneHold = false;

  async function prepare() {
    if (!htmlCache) htmlCache = await (await fetch(BASE + 'index.html')).text();
    if (!inputs) {
      const m = JSON.parse(await (await fetch('demo/set/manifest.json')).text());
      inputs = m.entries.filter(e => e.route === 'photo_post' && e.inputImage).map(e => e.inputImage.replace(/^\//, ''));
    }
  }
  function loadDemoFrame(k) {
    const abs = new URL(BASE, location.href).href;
    const shim = new URL('demo/replay.js', location.href).href;
    const cyc = Date.now();
    const inject = `<base href="${abs}"><script>window.__PREFIX="/projects/surreal-lens";window.__MANIFEST=${JSON.stringify(new URL("demo/set/manifest.json", location.href).href)};window.__START=${k};window.__CYC=${cyc};<\/script><script src="${shim}"><\/script>`;
    return new Promise(res => {
      // 外部資源（CDN）很慢時 load 事件會拖很久，所以頁面解析完就先開始，不等 load
      let done = false; const fin = () => { if (!done) { done = true; clearInterval(poll); res(); } };
      const poll = setInterval(() => { try { const d = frame.contentDocument; if (d && d.readyState !== 'loading' && d.getElementById('demoBtn') && frame.contentWindow.__CYC === cyc) fin(); } catch (e) {} }, 200);
      frame.onload = fin;
      frame.removeAttribute('src');
      frame.srcdoc = htmlCache.replace(/<head[^>]*>/i, m => m + inject);
    });
  }
  async function until(fn, ms, my) {
    const t0 = performance.now();
    while (my === token && performance.now() - t0 < ms) { try { if (fn()) return true; } catch (e) {} await sleep(150); }
    return false;
  }
  const phase = n => { const c = document.getElementById('p-v9'); if (c) c.dataset.ph = n; };   // 0 在現場 1 偵測 2 轉化
  const doc = () => frame.contentDocument;
  const $ = id => doc().getElementById(id);
  const say = () => doc().body.innerText;
  function moveTo(el) {
    const r = el.getBoundingClientRect();
    cur.style.transform = `translate(${r.left + r.width / 2}px, ${r.top + r.height / 2}px)`;
    cur.classList.add('show');
  }
  async function tap(el, my) {
    moveTo(el); await sleep(1000); if (my !== token) return;
    cur.classList.remove('tap'); void cur.offsetWidth; cur.classList.add('tap');
    await sleep(180); el.click();
  }
  async function cycle(k, my) {
    console.info('[demo] cycle', k); await loadDemoFrame(k % inputs.length); if (my !== token) { console.info('[demo] token changed after load'); return; }
    if (!await until(() => $('demoBtn') && $('demoBtn').offsetParent, 8000, my)) { console.info('[demo] no demoBtn'); return; }
    cur.style.transform = `translate(${inner.clientWidth * .6}px, ${inner.clientHeight * .9}px)`; cur.classList.add('show');
    await sleep(2200); if (my !== token) return;

    // 1 上傳照片（用錄影當時的原圖）
    const photoInput = $('photoInput');
    await tap($('demoBtn'), my); if (my !== token) return;
    const blob = await (await fetch(inputs[k % inputs.length])).blob();
    const w = frame.contentWindow;
    const dt = new w.DataTransfer(); dt.items.add(new w.File([blob], 'demo.jpg', { type: blob.type }));
    photoInput.files = dt.files; photoInput.dispatchEvent(new w.Event('change', { bubbles: true })); phase(1);

    // 2 進入鏡頭畫面後，切到 Reading
    if (!await until(() => $('modeSurreal') && $('modeSurreal').offsetParent && !$('modeSurreal').disabled, 90000, my)) { console.info('[demo] no modeSurreal'); return; }
    await sleep(2500); if (my !== token) return;
    await tap($('modeSurreal'), my); if (my !== token) return; phase(2);

    // 3 等生成完成，停一下讓人看結果
    await until(() => /Painting/.test(say()), 8000, my);
    await until(() => !/Painting/.test(say()), 40000, my);
    await sleep(1500); if (my !== token) return;
    // 轉完就結束，不再按回 Reality，直接進下一幕黑色光暈
    return true;                                  // 完整播完一輪
  }
  async function run() {
    if (running) return; running = true; refresh();
    const my = ++token;
    try {
      await prepare();
      for (let k = 0; my === token; k++) {
        const ok = await cycle(k, my);
        // 只播一輪：播完就通知頁面做黑色光暈轉場，手機消失（頁面沒有接收者時維持原本的循環）
        if (ok && my === token && window.v9Done) { token++; doneHold = true; cur.classList.remove('show'); window.v9Done(); break; }
      }
    }
    catch (e) { console.warn('demo', e); }
    running = false;
  }
  function stop() { token++; cur.classList.remove('show'); }

  const bDemo = document.getElementById('v9Demo'), bHands = document.getElementById('v9Hands');
  if (bDemo && bHands) bDemo.onclick = () => { bDemo.classList.add('on'); bHands.classList.remove('on'); phone.classList.add('demo'); frame.removeAttribute('srcdoc'); frame.removeAttribute('src'); token++; running = false; if (visible) run(); };
  if (bDemo && bHands) bHands.onclick = () => {
    token++; running = false; cur.classList.remove('show');
    bHands.classList.add('on'); bDemo.classList.remove('on'); phone.classList.remove('demo');
    frame.removeAttribute('srcdoc'); frame.src = BASE + 'index.html?v=' + Date.now();
  };
  // 用定時檢查取代 IntersectionObserver：頁面被其他腳本重組時也不會失效
  setInterval(() => {
    if (!refresh()) return;
    const r = page.getBoundingClientRect();
    const vis = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0) > innerHeight * 0.6;
    if (doneHold) { if (!vis) { doneHold = false; visible = false; } return; }   // 已播完、正在做光暈轉場：手機層消失前不要重播
    if (vis === visible) { if (vis && phone.classList.contains('demo') && !running) run(); return; }
    visible = vis;
    if (!phone.classList.contains('demo')) return;
    if (visible) run(); else { stop(); running = false; }
  }, 400);
})();
