/**
 * Veritas English Service Worker (v1.0)
 * - 오프라인 완벽 지원: 앱 셸 및 핵심 학습 데이터 캐싱
 * - Stale-While-Revalidate 전략으로 빠른 로딩 및 최신화 동시 지원
 */
const CACHE_NAME = 'veritas-english-v20261208';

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
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      const fetchPromise = fetch(req)
        .then((networkRes) => {
          if (networkRes && networkRes.status === 200 && networkRes.type === 'basic') {
            const copy = networkRes.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return networkRes;
        })
        .catch(() => cached);

      return cached || fetchPromise;
    })
  );
});
