/* ==========================================================================
   SW.JS — Offline-First PWA Service Worker for SKYLINE 911
   ========================================================================== */

const CACHE_NAME = 'skyline-911-pwa-v14';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './story-config.js',
  './firebase-sync.js',
  './audio-sfx.js',
  './audio-track-player.js',
  './pixel-sprites.js',
  './stage-renderer.js',
  './fighter-engine.js',
  './story-engine.js',
  './hub-modes.js',
  './date-minigame.js',
  './goodluck-cutscene.js',
  './homepage-scene.js',
  './app.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Let Firestore, Google Fonts, and third-party APIs hit the network directly
  if (url.origin !== self.location.origin) {
    return;
  }

  event.respondWith(
    fetch(new Request(req, { cache: 'no-cache' }))
      .then((res) => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
