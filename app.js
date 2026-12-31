(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const nav = byId('nav');
  const menu = byId('menuToggle');
  const toggle = open => {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Închide meniul' : 'Deschide meniul');
  };
  menu.addEventListener('click', () => toggle(!nav.classList.contains('open')));
  document.addEventListener('click', e => {
    if (!menu.contains(e.target)) toggle(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      toggle(false);
      menu.focus();
    }
  });
  const links = Array.from(nav.querySelectorAll('a'));
  const sections = links.map(a => document.querySelector(a.hash));
  function activeSection() {
    const active = sections.findLastIndex(s => s.getBoundingClientRect().top <= innerHeight * .42);
    links.forEach((a, i) => {
      if (i === Math.max(0, active)) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', activeSection, {passive:true});
  activeSection();

  const loop = byId('loop');
  const playback = byId('playback');
  const viewer = byId('viewer');
  const video = byId('trailer');
  const picture = byId('full-shot');
  const browse = byId('browse');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const chapters = [
    [0, 'La bar cu Purcar', '78%', '0%'],
    [4, 'La masă cu Robi', '50%', '14%'],
    [11, 'Bere și țuică', '50%', '14%'],
    [14.6, 'Duel cu Purcar', '50%', '14%'],
    [19, 'Aurora lui Bora', '50%', '14%'],
    [22, 'Oglinzi și gheață', '50%', '14%']
  ];
  let inView = false;
  let wantsPlay = !reduced.matches && !navigator.connection?.saveData;
  let current = -1;
  loop.muted = true;
  function showState() {
    const paused = loop.paused;
    playback.setAttribute('aria-label', paused ? 'Pornește fundalul video' : 'Pune pauză fundalului video');
    playback.querySelector('use').setAttribute('href', paused ? '#play' : '#pause');
  }
  function updatePlayback() {
    if (!wantsPlay || !inView || document.hidden || viewer.open) loop.pause();
    else if (loop.paused) loop.play().catch(showState);
  }
  loop.addEventListener('play', showState);
  loop.addEventListener('pause', showState);
  loop.addEventListener('error', () => document.querySelector('.reel').hidden = true);
  document.addEventListener('visibilitychange', updatePlayback);
  reduced.addEventListener('change', () => {
    wantsPlay = !reduced.matches;
    updatePlayback();
  });
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    updatePlayback();
  }).observe(byId('jocul'));
  playback.addEventListener('click', () => {
    wantsPlay = loop.paused;
    updatePlayback();
  });
  const buttons = chapters.map(([at, name]) => {
    const btn = document.createElement('button');
    btn.title = name;
    btn.setAttribute('aria-label', name);
    btn.addEventListener('click', () => {
      if (loop.readyState) loop.currentTime = at;
      else {
        loop.addEventListener('loadedmetadata', () => loop.currentTime = at, {once:true});
        loop.load();
      }
      updatePlayback();
    });
    byId('segments').append(btn);
    return btn;
  });
  function chapter() {
    const index = Math.max(0, chapters.findLastIndex(([at]) => loop.currentTime >= at));
    if (index === current) return;
    if (current >= 0) buttons[current].removeAttribute('aria-current');
    buttons[index].setAttribute('aria-current', 'true');
    const [, name, pos, shift] = chapters[index];
    byId('chapter').textContent = name;
    byId('counter').textContent = '0' + (index + 1) + ' / 0' + chapters.length;
    loop.classList.toggle('at-table', [1,3,5].includes(index));
    loop.style.setProperty('--pos', pos);
    loop.style.setProperty('--shift', shift);
    current = index;
  }
  loop.addEventListener('timeupdate', chapter);
  loop.addEventListener('seeking', chapter);
  chapter();

  const shots = byId('fx-options').querySelectorAll('button');
  shots.forEach(btn => btn.addEventListener('click', () => {
    shots.forEach(b => b.setAttribute('aria-pressed', String(btn === b)));
    byId('fx-image').src = 'assets/han/' + btn.dataset.shot + '.webp';
    byId('fx-image').alt = btn.dataset.alt;
  }));

  const gallery = Array.from(document.querySelectorAll('.secrets a'));
  let slide = 0;
  function select(index) {
    slide = (index + gallery.length) % gallery.length;
    const link = gallery[slide];
    picture.src = link.href;
    picture.alt = link.querySelector('img').alt;
    byId('media-name').textContent = link.querySelector('h3').textContent;
    byId('caption').textContent = link.querySelector('p').textContent;
  }
  function open(movie) {
    video.hidden = !movie;
    picture.hidden = movie;
    browse.hidden = movie;
    loop.pause();
    viewer.showModal();
    byId('dismiss').focus({preventScroll:true});
  }
  document.querySelectorAll('[data-trailer]').forEach(link => link.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || !viewer.showModal) return;
    e.preventDefault();
    const [title, poster] = {
      cinema: ['Cursa 09 · Treziri · Trailer de poveste', 'treziri'],
      arc: ['O mână de tarot · Gameplay', 'carti-iarna']
    }[link.dataset.trailer];
    byId('media-name').textContent = title;
    video.setAttribute('aria-label', title);
    video.poster = 'assets/han/' + poster + '.webp';
    video.src = link.href;
    open(true);
    video.play().catch(() => { /* Player controls remain available. */ });
  }));
  gallery.forEach((link, index) => link.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || !viewer.showModal) return;
    e.preventDefault();
    select(index);
    open(false);
  }));
  browse.firstElementChild.onclick = () => select(slide - 1);
  browse.lastElementChild.onclick = () => select(slide + 1);
  viewer.addEventListener('keydown', e => {
    if (picture.hidden) return;
    if (e.key === 'ArrowRight') select(slide + 1);
    if (e.key === 'ArrowLeft') select(slide - 1);
  });
  byId('dismiss').onclick = () => viewer.close();
  viewer.addEventListener('click', e => {
    if (e.target === viewer) viewer.close();
  });
  viewer.addEventListener('close', () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
    updatePlayback();
  });
})();