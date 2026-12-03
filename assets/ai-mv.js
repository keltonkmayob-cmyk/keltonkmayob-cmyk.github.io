(() => {
  const languages = {zh:'中文', ja:'日本語', en:'English'};
  const players = [...document.querySelectorAll('[data-mv] video')];
  for (const card of document.querySelectorAll('[data-mv]')) {
    const video = card.querySelector('video');
    const spoken = card.querySelector('.mv-status');
    const code = card.dataset.mv;
    const captions = card.dataset.captions === 'yes';
    let last = 'zh';
    card.addEventListener('change', (event) => {
      const input = event.target;
      if (input.type !== 'radio' || !(input.value in languages) || input.value === last) return;
      const language = input.value;
      const wasPlaying = !video.paused && !video.ended;
      video.pause();
      video.src = `assets/mv-${code}-${language}.mp4`;
      if (captions) {
        const s = card.querySelector('track');
        const srclang = {zh:'zh-Hans',ja:'ja',en:'en'}[language];
        s.src = `assets/mv-${code}-${language}.vtt`;
        s.srclang = srclang;
        s.label = languages[language];
      }
      video.load();
      last = language;
      spoken.textContent = '已切换至' + languages[language] + '版';
      if (wasPlaying) video.play().catch(() => {});
    });
    video.addEventListener('play', () => {
      for (const other of players) if (other !== video && !other.paused) other.pause();
    });
    video.addEventListener('error', () => {
      spoken.textContent = '这个版本暂时无法加载，请稍后重试。';
    });
  }
})();
