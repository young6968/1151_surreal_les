// 作品集用的重播墊片：把 V9 對 Worker 的呼叫，改成用 recordings/ 裡之前錄好的回應回答。
// 不連網、不花費、不修改 V9 原始檔。邏輯取自 SurrealLens_V9_Lab/demo_tools/rec.js。
(() => {
  const PREFIX = window.__PREFIX || '/projects/surreal-lens';
  // 演示時 App 會檢查「有沒有填 token」。只在這個演示畫面裡假裝有（不寫入、不影響真實設定）。
  const realGet = Storage.prototype.getItem;
  Storage.prototype.getItem = function (k) {
    const v = realGet.call(this, k);
    return (!v && k === 'surreallens_v7_fal_token') ? 'demo' : v;
  };
  const realFetch = window.fetch.bind(window);
  const ROUTE = /\/v1\/(dream|live|photo|reading|health)(\/[^?]*)?/;
  const START = window.__START || 0;
  const SPEED = window.__SPEED || 1;
  const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json' } });
  const sleep = ms => new Promise(r => setTimeout(r, ms * SPEED));

  let manifest = null; const used = {}; let photoSeq = 0;
  const load = async () => manifest || (manifest = JSON.parse(
    window.__MANIFEST ? await (await realFetch(window.__MANIFEST)).text()
      : (await (await realFetch(PREFIX + '/recordings/manifest.json')).text()).split('"/recordings/').join('"' + PREFIX + '/recordings/')
  ).entries);
  const pick = async route => {
    const list = (await load()).filter(e => e.route === route);
    if (!list.length) return null;
    const i = used[route] = ((used[route] ?? (START - 1)) + 1) % list.length;
    return list[i];
  };
  const DELAY = { dream: 2200, live: 700, reading: 1800 };

  window.fetch = async (input, init = {}) => {
    const url = typeof input === 'string' ? input : input.url;
    const m = ROUTE.exec(url);
    if (!m) return realFetch(input, init);
    const method = (init.method || 'GET').toUpperCase();
    if (m[1] === 'health') return json({ ok: true });
    if (m[1] === 'photo') {
      if (method === 'POST') { const e = await pick('photo_get'); if (!e) return json({ error: 'no_recording' }, 404); return json({ id: 'demo-' + used.photo_get + '-' + (++photoSeq) }); }
      const idx = parseInt(/demo-(\d+)-/.exec(url)?.[1] ?? '0', 10);
      const list = (await load()).filter(e => e.route === 'photo_get');
      await sleep(900);
      return json(list[idx % list.length].response);
    }
    const e = await pick(m[1]);
    if (!e) return json({ error: 'no_recording', detail: 'Nothing recorded for ' + m[1] }, 404);
    await sleep(DELAY[m[1]] || 1000);
    return json(e.response, e.status || 200);
  };
})();
