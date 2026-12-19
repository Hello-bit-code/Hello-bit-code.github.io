/* Native scroll-driven campaign choreography. No external libraries. */
(() => {
  'use strict';
  const root = document.documentElement;
  const hero = document.querySelector('.hero');
  const track = document.querySelector('.story-track');
  const stage = document.querySelector('.story-stage');
  const slides = [...document.querySelectorAll('[data-slide]')];
  const media = [...document.querySelectorAll('[data-media]')];
  const chapters = [...document.querySelectorAll('[data-chapter]')];
  const reveals = [...document.querySelectorAll('.reveal')];
  const nav = [...document.querySelectorAll('header nav a')];
  const toggle = document.querySelector('.motion-toggle');
  let manualOff = false;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(pointer:fine) and (hover:hover)');
  if (!hero || !track || !stage || slides.length !== 3) return;
  let active = -1, queued = false, revealObserver, clickTarget = null, clickUntil = 0;
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const setActive = (index) => {
    if (active === index) return;
    active = index;
    stage.dataset.active = String(index);
    slides.forEach((slide, i) => {
      slide.classList.toggle('active', i === index);
      slide.setAttribute('aria-hidden', String(i !== index));
      slide.inert = i !== index;
    });
    media.forEach((item, i) => {
      item.classList.toggle('active', i === index);
      item.setAttribute('aria-hidden', String(i !== index));
    });
    chapters.forEach((button, i) => {
      button.classList.toggle('active', i === index);
      button.setAttribute('aria-current', String(i === index));
    });
  };
  const navHeight = () => document.querySelector('.header').getBoundingClientRect().height;
  const getRange = () => Math.max(1, track.offsetHeight - stage.offsetHeight);
  const update = () => {
    queued = false;
    const top = scrollY;
    root.style.setProperty('--page-progress', String(clamp(top / Math.max(1, root.scrollHeight - innerHeight), 0, 1)));
    if (root.classList.contains('motion-ready')) {
      hero.style.setProperty('--scroll-y', Math.min(250, Math.max(0, top * .55)) + 'px');
      const progress = clamp((navHeight() - track.getBoundingClientRect().top) / getRange(), 0, 1);
      const index = Math.min(2, Math.floor(progress * 3));
      if (clickTarget !== null && performance.now() < clickUntil && index !== clickTarget) {
        setActive(clickTarget);
      } else {
        clickTarget = null;
        setActive(index);
      }
      stage.style.setProperty('--story-progress', String(progress));
    }
    const anchor = navHeight() + innerHeight * .38;
    let selected = '';
    nav.forEach(link => {
      const section = document.querySelector(link.hash);
      if (section && section.getBoundingClientRect().top <= anchor) selected = link.hash;
    });
    nav.forEach(link => {
      link.classList.toggle('current', link.hash === selected);
      if (link.hash === selected) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };
  const requestUpdate = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  const configure = () => {
    if (revealObserver) revealObserver.disconnect();
    clickTarget = null;
    root.classList.toggle('motion-off', manualOff || reduced.matches);
    if (toggle) {
      toggle.setAttribute('aria-pressed', String(manualOff || reduced.matches));
      toggle.textContent = manualOff || reduced.matches ? '모션 켜기' : '모션 끄기';
      toggle.disabled = reduced.matches;
      toggle.title = reduced.matches ? '기기의 동작 줄이기 설정이 적용되었습니다' : '';
    }
    root.classList.toggle('motion-ready', !manualOff && !reduced.matches && 'IntersectionObserver' in window);
    if (root.classList.contains('motion-ready')) {
      revealObserver = new IntersectionObserver(entries => {
        for (const entry of entries) if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      }, {threshold:.12});
      reveals.forEach(item => revealObserver.observe(item));
      const last = Math.max(0, active);
      active = -1;
      setActive(last);
    } else {
      reveals.forEach(item => item.classList.add('is-visible'));
      slides.forEach(slide => {slide.removeAttribute('aria-hidden');slide.inert = false;});
      media.forEach(item => item.removeAttribute('aria-hidden'));
      chapters.forEach(button => {button.hidden = true;});
    }
    if(root.classList.contains('motion-ready')) chapters.forEach(button=>button.hidden=false);
    if(!root.classList.contains('motion-ready')) {
      stage.style.setProperty('--story-progress','1');
      active = -1;
    }
    requestUpdate();
  };
  chapters.forEach((button,index) => button.addEventListener('click', () => {
    if (!root.classList.contains('motion-ready')) return;
    clickTarget = index;
    clickUntil = performance.now() + 1250;
    setActive(index);
    const start = scrollY + track.getBoundingClientRect().top - navHeight();
    const target = start + getRange() * ((index + .5) / 3);
    window.scrollTo({top:target, behavior:'smooth'});
  }));
  hero.addEventListener('pointermove',event => {
    if (manualOff || reduced.matches || !finePointer.matches) return;
    const rect=hero.getBoundingClientRect();
    hero.style.setProperty('--mx', ((event.clientX-rect.left)/rect.width-.5)*22+'px');
    hero.style.setProperty('--my', ((event.clientY-rect.top)/rect.height-.5)*18+'px');
  }, {passive:true});
  hero.addEventListener('pointerleave',()=>{hero.style.setProperty('--mx','0px');hero.style.setProperty('--my','0px');});
  window.addEventListener('scroll',requestUpdate,{passive:true});
  window.addEventListener('resize',()=>{clickTarget=null;requestUpdate();},{passive:true});
  if (toggle) {
    toggle.hidden = false;
    toggle.addEventListener('click', () => { manualOff = !manualOff; configure(); });
  }
  if (reduced.addEventListener) reduced.addEventListener('change',configure);
  configure();
})();
