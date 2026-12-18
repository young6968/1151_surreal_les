// Injected by demo_tools/serve.mjs. record = pass through + save copies; replay = answer from saved files, no network.
(() => {
  const MODE = window.__DEMO_MODE;
  const realFetch = window.fetch.bind(window);
  const ROUTE = /\/v1\/(dream|live|photo|reading|health)(\/[^?]*)?/;
  const q = new URLSearchParams(location.search);
  const SPEED = parseFloat(q.get('speed') || '1');            // replay: 0.5 = twice as fast
  const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json' } });
  const sleep = ms => new Promise(r => setTimeout(r, ms * SPEED));

  if (MODE === 'record') {
    window.fetch = async (input, init = {}) => {
      const url = typeof input === 'string' ? input : input.url;
      const m = ROUTE.exec(url);
      if (!m || m[1] === 'health') return realFetch(input, init);
      const t0 = performance.now();
      const res = await realFetch(input, init);
      const method = (init.method || 'GET').toUpperCase();
      const route = m[1] === 'photo' ? (method === 'POST' ? 'photo_post' : 'photo_get') : m[1];
      res.clone().text().then(resText => {
        if (route === 'photo_get') { try { if (JSON.parse(resText).status !== 'done') return; } catch { return; } }   // keep only finished polls
        realFetch('/__rec', { method: 'POST', body: JSON.stringify({ route, method, status: res.status, ms: Math.round(performance.now() - t0), reqBody: typeof init.body === 'string' ? init.body : null, resText }) }).catch(() => {});
      }).catch(() => {});
      return res;
    };
    console.info('[demo] RECORD mode: Worker responses are being saved to recordings/');
    return;
  }

  if (MODE === 'replay') {
    let manifest = null; const used = {}; let photoSeq = 0;
    const load = async () => manifest || (manifest = (await (await realFetch('/recordings/manifest.json', { cache: 'no-store' })).json()).entries);
    const pick = async (route) => {
      const list = (await load()).filter(e => e.route === route);
      if (!list.length) return null;
      const START = parseInt(q.get('start') || '0', 10) || 0;   // ?start=2 begins at the 3rd recording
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
    console.info('[demo] REPLAY mode: answering from recordings/, no network used');
  }
})();
