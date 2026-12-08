/**
 * Veritas English Service Worker (v2.0)
 * - 온라인 시 Network-First로 최신 코드 즉시 반영, 오프라인 시 캐시 폴백으로 100% 동작
 */
const CACHE_NAME = 'veritas-english-v20261208_v3';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './assets/icon-veritas.svg',
  './css/style.css',
  './css/print_book.css',
  './js/app.js',
  './js/storage.js',
  './js/tts.js',
  './js/flashcards.js',
  './js/quiz.js',
  './js/review.js',
  './js/expressions.js',
  './js/speech_shadowing.js',
  './js/study_report.js',
  './js/achievements.js',
  './js/assistant_engine.js',
  './js/word_rush.js',
  './js/scramble.js',
  './js/wrong_note.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.allSettled(
        CORE_ASSETS.map((url) => cache.add(url).catch(() => null))
      );
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // 외부 API/스트리밍/Firebase는 캐시 제외
  if (url.origin !== self.location.origin) {
    return;
  }

  event.respondWith(
    fetch(req)
      .then((networkRes) => {
        if (networkRes && networkRes.status === 200 && networkRes.type === 'basic') {
          const copy = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return networkRes;
      })
      .catch(() => caches.match(req))
  );
});
