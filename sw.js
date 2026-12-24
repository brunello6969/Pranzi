// Rete prima (così gli aggiornamenti arrivano), copia salvata se sei offline.
const CACHE = 'pranzi-v1';
const FILES = ['./', 'index.html', 'calc.js', 'manifest.json', 'icon.png'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const net = fetch(e.request).then(async res => {
    if (res.ok) await (await caches.open(CACHE)).put(e.request, res.clone());
    return res;
  });
  e.waitUntil(net.catch(() => {}));
  // Segnale debole: dopo 3 secondi usa la copia salvata, se c'è.
  const saved = () => caches.match(e.request, { ignoreSearch: true });
  const slow = new Promise(r => setTimeout(r, 3000)).then(saved).then(hit => hit || net);
  e.respondWith(Promise.race([net, slow]).catch(async () => (await saved()) || Response.error()));
});
