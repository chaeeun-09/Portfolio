// 박채은 PM 포트폴리오 v2 — 화면 축소, 페이지 이동, 이미지 교체 슬롯
(() => {
  const PAGE_W = 1920;
  const frames = [...document.querySelectorAll('.page-frame')];

  // 1) 이미지 슬롯: 파일이 없으면 플레이스홀더 표시
  document.querySelectorAll('.slot > img').forEach(img => {
    const slot = img.parentElement;
    const miss = () => slot.classList.add('missing');
    if (img.complete && img.naturalWidth === 0) miss();
    img.addEventListener('error', miss);
  });

  // 2) 화면 폭에 맞춰 1920×1080 캔버스 축소
  const fit = () => {
    const w = document.documentElement.clientWidth;
    const scale = w <= 760 ? 1 : Math.min(1, (w - 48) / PAGE_W);
    document.documentElement.style.setProperty('--scale', scale.toFixed(4));
  };
  fit();
  addEventListener('resize', fit);
  addEventListener('beforeprint', () => document.documentElement.style.setProperty('--scale', 1));
  addEventListener('afterprint', fit);

  // 3) 상단 페이지 목록
  const pager = document.getElementById('pager');
  frames.forEach(f => {
    const li = document.createElement('li');
    li.innerHTML = `<a href="#${f.id}">${f.id.slice(1)}</a>`;
    pager.appendChild(li);
  });
  const links = [...pager.querySelectorAll('a')];

  // 4) 현재 페이지 표시
  let current = 0;
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        current = frames.indexOf(e.target);
        links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
      }
    });
  }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
  frames.forEach(f => io.observe(f));

  // 5) 이전/다음
  const go = d => {
    const next = Math.max(0, Math.min(frames.length - 1, current + d));
    frames[next].scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  document.querySelector('[data-go="prev"]').addEventListener('click', () => go(-1));
  document.querySelector('[data-go="next"]').addEventListener('click', () => go(1));
  addEventListener('keydown', e => {
    if (['ArrowRight', 'PageDown'].includes(e.key)) { e.preventDefault(); go(1); }
    if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); go(-1); }
  });
})();
