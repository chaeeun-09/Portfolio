// 박채은 PM 포트폴리오 — 화면 축소, 페이지 이동, 이미지 교체 슬롯
(() => {
  const TOTAL = 20;
  const PAGE_W = 1440;
  const frames = [...document.querySelectorAll('.page-frame')];
  const built = new Set(frames.map(f => f.id));

  // 1) 이미지 슬롯: 파일이 없으면 플레이스홀더 표시
  document.querySelectorAll('.slot > img').forEach(img => {
    const slot = img.parentElement;
    const miss = () => slot.classList.add('missing');
    if (img.complete && img.naturalWidth === 0) miss();
    img.addEventListener('error', miss);
  });

  // 2) 화면 폭에 맞춰 1440×900 캔버스 축소 (좁은 화면은 CSS가 세로 재배치)
  const fit = () => {
    const w = document.documentElement.clientWidth;
    const scale = w <= 760 ? 1 : Math.min(1, (w - 48) / PAGE_W);
    document.documentElement.style.setProperty('--scale', scale.toFixed(4));
  };
  fit();
  addEventListener('resize', fit);
  addEventListener('beforeprint', () => document.documentElement.style.setProperty('--scale', 1));
  addEventListener('afterprint', fit);

  // 3) 상단 페이지 목록 (아직 만들지 않은 페이지는 비활성)
  const pager = document.getElementById('pager');
  for (let i = 1; i <= TOTAL; i++) {
    const id = 'p' + String(i).padStart(2, '0');
    const li = document.createElement('li');
    if (!built.has(id)) li.className = 'todo';
    li.innerHTML = `<a href="#${id}">${String(i).padStart(2, '0')}</a>`;
    pager.appendChild(li);
  }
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

  // 5) 이전/다음: 버튼과 키보드(←/→, PageUp/PageDown)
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
