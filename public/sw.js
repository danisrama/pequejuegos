const PREFIX='pequejuegos-shell-';
const CACHE_NAME=PREFIX+'v28';
const APP_SHELL=[
  '/rounds.js', '/voice-bank.js', '/scenes.js', '/discover.js',
  '/', '/style.css?v=20', '/app.js?v=20', '/puzzle-motion.js?v=1', '/art.js', '/drawings.js?v=23', '/audio.js?v=23', '/pager.js', '/wash.js?v=20', '/animals.js?v=19', '/play.js?v=20',
  '/sfx/rain.mp3', '/sfx/forest.mp3',
  '/sfx/car.mp3', '/sfx/patrol.mp3', '/sfx/tractor.mp3', '/sfx/train.mp3',
  '/fonts/nunito.woff2', '/manifest.webmanifest', '/favicon.ico', '/apple-touch-icon.png',
  '/icons/sol-32.png', '/icons/sol-152.png', '/icons/sol-167.png',
  '/icons/sol-192.png', '/icons/sol-512.png'
];

const OPTIONAL=['/discover/bubbles.mp3',
  '/discover/c0.mp3',
  '/discover/cat.mp3',
  '/discover/cow.mp3',
  '/discover/elephant.mp3',
  '/discover/f0.mp3',
  '/discover/flight.mp3',
  '/discover/frog.mp3',
  '/discover/l0.mp3',
  '/discover/l1.mp3',
  '/discover/l2.mp3',
  '/discover/n0.mp3',
  '/discover/p0.mp3',
  '/discover/p1.mp3',
  '/discover/p2.mp3',
  '/discover/p3.mp3',
  '/discover/p4.mp3',
  '/discover/s0.mp3',
  '/discover/s1.mp3',
  '/discover/s2.mp3',
  '/discover/s3.mp3',
  '/discover/s4.mp3',
  '/discover/s5.mp3',
  '/discover/sheep.mp3'];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE_NAME)
    .then(cache=>cache.addAll(APP_SHELL.map(url=>new Request(url,{cache:'reload'}))))
    .then(()=>caches.open(CACHE_NAME))
    .then(cache=>Promise.all(OPTIONAL.map(url=>cache.add(new Request(url,{cache:'reload'})).catch(()=>{}))))
    .then(()=>self.skipWaiting()));
});

self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys()
    .then(keys=>Promise.all(keys.filter(key=>key.startsWith(PREFIX) && key!==CACHE_NAME)
      .map(key=>caches.delete(key))))
    .then(()=>self.clients.claim()));
});

self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||new URL(request.url).origin!==self.location.origin) return;
  if(request.mode==='navigate'){
    event.respondWith(fetch(request).catch(()=>caches.match('/')));
  }else{
    event.respondWith(caches.match(request).then(cached=>cached||fetch(request)));
  }
});


