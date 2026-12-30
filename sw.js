// Run "node sw.js --build" in the published tree after changing the web app.
// Each install gets a complete, verified snapshot, including the two local runtimes.
'use strict';
const version = 'JtTpLNSRcPLBqO1Btp';
const files = {"academy.css":"IdkDKLB9tW9lhpEZRqucNgpKSBrqjy01gT18N+BR6ig=","base.webp":"9dXaku5PZ9WruZaX1nmyoXlUzUPWe/OwRyJrlP2l3ZU=","checks-advanced.js":"t1KrU/f8JWbqycZFuK/Tf0BtPkl9j5tTqNkJUICQOCo=","checks-core.js":"7MVSMaLRWeFc1oXAwHDbLJ729KfC5E3KRoB9cdEGm7Q=","checks-functions.js":"+zO7+NydZ7HRPlFY9g1wGzRiUeRIRxUPelVQT0Plpjg=","checks-oop.js":"0VyDZKOC+WhNrKM1POmYQsM3Jx/9ENFOVVbfDYTYeIQ=","cinema.css":"uBEuGgf/xnx5BbfR1avYXcmoCVIwnJhOEUcz7RUBOQ4=","cinema.js":"C79s5lDqTiy9W4rD+u8nRUOwgKLWzAtEqTWlI1qxXZ0=","comfort.css":"D+WDU0a7Ttu6gavhr7XXNX2u0U+UijutrEANbA6Bc2I=","concepts.js":"y6BBW4ZgAFipaTgmu1pN8HLslurkUvTHmB8X4uEzakk=","connections.js":"Jbh19gRQXqqEDeqq1j8WuLjc/Lorsqp04zvWRIyFL7Y=","course-advanced.js":"gwcYStex1xfcH5oMVAeQmeVUkgDFKR5uuX0Q7uTnAHc=","course-core.js":"q/6/oe/RGr+nZz0q2whsuND2EUG0xm1dSdlvWygt6JE=","course-functions.js":"TAw+BiXw6OXEBVcySlt1n8r3PobdosDsVHXrhErD1GI=","course-logic.js":"H3FMaHN4te3KA4qoalfYbvEKZrAOWnco3loHFmqDfRI=","course-oop.js":"9ibfvVwy2jkj5ttD4FzTd7XPhmyAUVeJ/SQ2Gf2jAE4=","courses.css":"FrYRt9mHa0rbISmio/w7+LktbGbJlv19BIVyoRx8U64=","courses.js":"WqeVHlTnR4t1aOoq9uW12EcHT49igZgQBfkE5gr8bxc=","crystals.js":"T1ogUQrNJn1CZ+z/8KhXQggwuSBMN7bnDjjpQTWdfZM=","drills.js":"uskNdOyP7zj4XjN0cm0sXcX2SgA5sCe6MXwaGLIaCUk=","expedition.js":"dW89S7YceI1jL6Z9cAcw4IbFZApq4d/VL6t9+QQWQBA=","experiments.css":"x6ZVj2v+17rLpDgnca+TzdEAgKUk3isbjuVgIAy0FO4=","factory.js":"gujO/5gaRsToFgT6i6c3vrwOlgSdgz2/t2+/yQ/e+bc=","focus.css":"SK4H4TJM9liW+JrKshvzrw/RV0MuIaHkXfT6mEttxVc=","focus.js":"lk47H7p/h6shI5tlaQ9P7DTzJw/2Xw+aJDiKotPyljQ=","game.js":"GCBKKLj0qYed17Je2dBBOK7Z5VfEgfuI4B4G4V6wgdc=","gates.css":"enj0BS4RdPcy+g+ALh6lM+ZaUgfoTa6CfMczpxQgpLc=","gates.js":"q6j4HPfIruTbEMItizZVNWnQMB9J7lEJgdLIlRY+ABY=","icon-180.png":"k2084mVNStP58uBv87tHiAIvMliKqSC39a+fWyeO4U0=","icon-192.png":"6ERvRycrlwgSL095pieaSAqHR/0enajdbCm1ysZaPOw=","icon-512.png":"9gSRGQaLwQxA1KvzaO+kIPNx2DRxzU0v9CSMKHe4go4=","index.html":"YR+4uRWmp02tMq2ffz1GijQNXnk170JuuZ5FRE6AZF0=","input.js":"uQLlIiU8xFniywOEgye1FO4dTf83OvzKjTjq4VqiLeU=","iphone.css":"CD46HknX7HT8z4oRpCZI/Olxa1rXIayNXjhRXYD/WwQ=","iphone.js":"OE0SGiFBoExlwEPFWe2zY6neXZ3pcv4ddFdhGRHySxs=","knowledge.js":"+ReeKqrweLo5cSDv45J3r98wv7IzuOMlcV97MZb808w=","landing.webp":"MyHZkqvzwA7TuUccr3J2BHC/kDxmiUJCpaFA/LCMbU0=","lessons.js":"RPyWEyPHGHAD4ZcQINIIgiUuM6dxQK7oXqnAh1FLCq8=","library.css":"SAu7i4whHnTVKPYaVzGBh8ADv0JZKWhqlMCAhi3sZzc=","library.js":"tMKhFkMDZCrVLuizevx37DIR2TXoR/wc1PBxclXndNY=","manifest.webmanifest":"Zv7HMFm1kzl7NU/MdYf+vvrl8arHDbb5m/capWU0+Hc=","offline.js":"3Cuh963s0cmjGkWxtAyYPtCA0PRS2aj8PFZQph+KvfY=","orbit-lab.zip":"5hQQcNcrdmM06Rutnsrm34MmCROya826Ijm6I3NQNrw=","orbit.css":"hSP6fvR1Y/q6h70kgAKmuFqY7eH7cQJABWh8Q4LhJBk=","orbit.svg":"MuaikqsOMw3sWKFKntJG4oz+ZzhYYzN2uoSDVUOq2Lk=","playback.js":"SL5blKeHNKPTjPXbDwgfF3J+Y6yZVgMhC+mH/XAIWnU=","port.js":"kHGnHp+NTrzCijiyL7Qgp87TTMBEKTp5mfaGv6DIIoE=","python.js":"nvGZKria4xZ2B746U4ozxEgyCzAyzsp4OLv6RumkqyI=","route.js":"NHvJRUlAxrbKFUN869qduUHwAOuRlUXpUT2RHkrOWgQ=","runner.js":"eA8K+eol498tWy+3dvlOWZAJHspIeco2su+Kg88burg=","runtime.js":"IpNfDxf22Y8ITT8MNDGrNsagl4IgLbPvBjDmxpN258E=","sprint.css":"sFEu+lsBi8wCoYtsitVG8PdiuquhP9TepekutMaHrd0=","sprint.js":"9Lv8tbhIiF5dZyjrbbvItIEwzvj8ydEbtqkC4aCj0OY=","sql-runner.js":"2we5EUegtaEyvw6haj54CzQcopCD4HKvzfyyOGKmkP0=","study.css":"lcNCL3upwRAf9alaR4aDtPSB3UucT0U2o5QeeKM4cEY=","style.css":"sQpFhtpSWA3IY52gMo6svNtAZDCAtwg6UZ/LAkpicwk=","traces.js":"HVHTrzX4+lo2EzPvU7Rcc47RktygB40UYxWPVDbXH9Q=","trail.css":"a/rswV/T/dPrsdaAMIJRi5A6CceWceVbVz9DcbLYVas=","trail.js":"JLEyxrGP47XRqzChNXp286jb22yHcHn5QuqaU78XKI4=","vendor/brython.js":"ojWS09MJcEIR3Xpy/9hlL/II+sxJq3d5ni+tBhodkOI=","vendor/brython_stdlib.js":"MKW4M/HnNeRaympqhzPtNe4XEojAG/6GYPeaT60R89Y=","vendor/sql-asm.js":"yDvqwWeunBrwdUSVVbHbaLJLUoDQ/GXB96xNHNEDRZ0=","world.js":"y8uWsXvaSdZ2FFOVNlIWjKYFTr6d4x4EFtuB3ExFpQc="};

if (typeof module === 'object' && module.exports) {
  if (process.argv[2] !== '--build') throw Error('Use node sw.js --build');
  const fs = require('node:fs');
  const hash = data => require('node:crypto').createHash('sha256').update(data).digest('base64');
  process.chdir(__dirname);
  const names = fs.readdirSync('.').concat(fs.readdirSync('vendor').map(p => 'vendor/' + p));
  const snapshot = {};
  for (const path of names.sort()) {
    if (path === 'sw.js' || !/\.(?:html|webmanifest|css|js|png|jpe?g|webp|avif|svg|woff2?|zip|mp3|ogg|wav)$/.test(path)) continue;
    const data = fs.readFileSync(path);
    // Match both a Windows checkout and GitHub Pages' LF-normalized files.
    snapshot[path] = hash(isText(path) ? data.toString('utf8').replace(/\r\n/g, '\n') : data);
  }
  const source = fs.readFileSync(__filename, 'utf8').replace(/\r\n/g, '\n')
    .replace(/^const files = .*;$/m, () => 'const files = ' + JSON.stringify(snapshot) + ';')
    .replace(/^const version = .*;$/m, "const version = '';");
  const id = hash(source).slice(0, 18);
  fs.writeFileSync(__filename, source.replace(/^const version = .*;$/m, "const version = '" + id + "';"));
  console.log(Object.keys(snapshot).length, 'offline assets, version', id);
} else {
  serve();
}

function isText(path) {
  return /\.(?:html|webmanifest|js|css|svg)$/.test(path);
}

function serve() {
  const root = self.registration.scope;
  const prefix = 'planet:' + root + ':';
  const name = prefix + version;
  const paths = Object.keys(files);
  const urls = new Map(paths.map(path => [new URL(path, root).href, path]));
  const digest = async data => btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256', data))));

  async function download(path, fresh = false) {
    const url = new URL(path, root);
    if (fresh) url.searchParams.set('revision', files[path]);
    const response = await fetch(url, {redirect:'error', cache:fresh ? 'reload' : 'default'});
    if (response.status !== 200) throw Error('Offline resource unavailable: ' + path);
    const bytes = await response.clone().arrayBuffer();
    if (await digest(bytes) === files[path]) return response;
    if (isText(path) && new Uint8Array(bytes).includes(13)) {
      const text = new TextDecoder('utf-8',{ignoreBOM:true}).decode(bytes);
      if (await digest(new TextEncoder().encode(text.replace(/\r\n/g, '\n'))) === files[path]) return response;
    }
    if (!fresh) return download(path, true);
    throw Error('Offline version mismatch: ' + path);
  }

  // Cache writes are isolated from the active release. A retry resumes verified files.
  let operation;
  async function prepare(repair) {
    if (operation) return operation;
    operation = (async () => {
      const cache = await caches.open(name);
      const present = new Set((await cache.keys()).map(request => request.url));
      const missing = paths.filter(path => !present.has(root + path));
      if (!repair) return !missing.length;
      const queue = async () => {
        while (missing.length) {
          const path = missing.shift();
          await cache.put(root + path, await download(path));
        }
      };
      const results = await Promise.allSettled(Array.from({length:4}, queue));
      return results.every(result => result.status === 'fulfilled');
    })();
    try { return await operation; } finally { operation = null; }
  }

  self.addEventListener('install', event => {
    event.waitUntil(prepare(true).then(ok => {
      if (!ok) throw Error('Offline resources incomplete');
    }));
  });
  // No skipWaiting. An open lesson keeps its own scripts until all its tabs close.
  self.addEventListener('activate', event => {
    event.waitUntil((async () => {
      await self.clients.claim();
      const old = (await caches.keys()).filter(key => key.startsWith(prefix) && key !== name);
      await Promise.allSettled(old.map(key => caches.delete(key)));
    })());
  });
  self.addEventListener('message', event => {
    if (event.data?.type !== 'orbit-cache-check' || !event.ports[0]) return;
    event.waitUntil(prepare(event.data.repair).catch(() => false).then(ok => event.ports[0].postMessage(ok)));
  });
  self.addEventListener('fetch', event => {
    const req = event.request;
    if (req.method !== 'GET' || req.headers.has('Range')) return;
    const url = new URL(req.url);
    url.search = url.hash = '';
    const path = url.href === root ? 'index.html' : urls.get(url.href);
    if (!path) return;
    event.respondWith(caches.match(root + path, {cacheName:name, ignoreVary:true})
      .catch(() => undefined).then(hit => hit || fetch(req)));
  });
}
