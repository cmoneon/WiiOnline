// Adds the cross-origin isolation headers needed by Emscripten pthreads on
// static hosts such as GitHub Pages. The first visit reloads once after this
// worker takes control; normal servers (or Cloudflare Transform Rules) should
// send COOP/COEP headers directly, which bypasses this worker entirely.
'use strict';

self.addEventListener('install', event => {
    event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', event => {
    event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', event => {
    const requestUrl = new URL(event.request.url);
    if (requestUrl.origin !== self.location.origin) return;

    event.respondWith((async () => {
        // Avoid empty 304 responses when wrapping headers, while keeping normal
        // browser caching for large static assets (.wasm, .js, .bin) so the 16
        // Emscripten pthread workers do not re-download scripts over the network.
        const isNavigation = event.request.mode === 'navigate' || requestUrl.pathname.endsWith('.html');
        const requestHeaders = new Headers(event.request.headers);
        if (isNavigation) {
            requestHeaders.delete('if-none-match');
            requestHeaders.delete('if-modified-since');
        }
        let response = await fetch(new Request(event.request, {
            headers: requestHeaders,
            cache: isNavigation ? 'no-store' : 'default'
        }));
        if (response.status === 304) {
            requestHeaders.delete('if-none-match');
            requestHeaders.delete('if-modified-since');
            response = await fetch(new Request(event.request, {
                headers: requestHeaders,
                cache: 'no-store'
            }));
        }
        if (response.type === 'opaque') return response;

        const headers = new Headers(response.headers);
        headers.set('Cross-Origin-Opener-Policy', 'same-origin');
        headers.set('Cross-Origin-Embedder-Policy', 'require-corp');
        headers.set('Cross-Origin-Resource-Policy', 'same-origin');
        if (isNavigation) {
            headers.set('Cache-Control', 'no-store');
        }
        for (const name of ['content-length', 'content-encoding', 'transfer-encoding', 'connection', 'keep-alive']) {
            headers.delete(name);
        }
        return new Response(response.body, {
            status: response.status,
            statusText: response.statusText,
            headers,
        });
    })());
});
