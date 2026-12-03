(() => {
  const originalFetch = window.fetch.bind(window);
  const wasm = new URL('kanata-play.wasm', location.href);
  window.fetch = function (input, init) {
    const url = new URL(typeof input === 'string' || input instanceof URL ? input : input.url, location.href);
    if (url.origin !== wasm.origin || url.pathname !== wasm.pathname) return originalFetch(input, init);
    url.pathname += '.gz';
    return originalFetch(url, init).then(response => {
      if (!response.ok) return response;
      if (!response.body || typeof DecompressionStream !== 'function') throw new Error('请升级浏览器后再尝试运行网页试玩。');
      return new Response(response.body.pipeThrough(new DecompressionStream('gzip')), {
        headers: {'Content-Type': 'application/wasm', 'Content-Length': '39514754'},
      });
    });
  };
})();
