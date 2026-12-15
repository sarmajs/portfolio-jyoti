(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(pointer: fine)').matches;

  const countUp = el => {
    const target = parseFloat(el.dataset.count);
    const dec = parseInt(el.dataset.decimals || '0', 10);
    if (reduced) { el.textContent = target.toFixed(dec); return; }
    const start = performance.now();
    const step = now => {
      const p = Math.min((now - start) / 1200, 1);
      el.textContent = (target * p).toFixed(dec);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const fillSkill = card => {
    const level = parseInt(card.dataset.level, 10);
    const fill = $('.fill', card);
    const pct = $('.pct', card);
    fill.style.width = level + '%';
    if (reduced) { pct.textContent = level + '%'; return; }
    const start = performance.now();
    const step = now => {
      const p = Math.min((now - start) / 1400, 1);
      pct.textContent = Math.round(level * p) + '%';
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const initReveal = () => {
    const items = $$('.reveal');
    const onShow = el => {
      el.classList.add('visible');
      $$('[data-count]', el).forEach(countUp);
      if (el.classList.contains('skill')) fillSkill(el);
    };
    if (!('IntersectionObserver' in window)) { items.forEach(onShow); return; }
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(e => {
        if (e.isIntersecting) { onShow(e.target); obs.unobserve(e.target); }
      });
    }, { threshold: 0.15 });
    items.forEach((el, i) => {
      el.style.transitionDelay = reduced ? '0s' : (i % 4) * 0.08 + 's';
      el.addEventListener('transitionend', e => {
        if (e.propertyName === 'opacity') el.style.transitionDelay = '';
      });
      io.observe(el);
    });
  };

  const initNav = () => {
    const nav = $('#nav');
    const links = $$('.nav-links a');
    const btn = $('#menuBtn');
    const menu = $('#navLinks');
    const setMenu = open => {
      menu.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
      $('i', btn).className = open ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
    };
    btn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
    links.forEach(a => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('scroll', () => nav.classList.toggle('scrolled', window.scrollY > 10), { passive: true });
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(s => io.observe(s));
  };

  const initTimeline = () => {
    $$('.t-head').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = btn.parentElement;
        const open = item.classList.toggle('open');
        btn.setAttribute('aria-expanded', String(open));
      });
    });
  };

  const initSkills = () => {
    $$('.skill').forEach(card => {
      card.addEventListener('click', () => {
        const fill = $('.fill', card);
        fill.style.width = '0%';
        requestAnimationFrame(() => requestAnimationFrame(() => fillSkill(card)));
      });
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.click(); }
      });
    });
  };

  const initTilt = () => {
    if (!fine || reduced) return;
    $$('[data-tilt]').forEach(el => {
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transition = 'transform .08s ease-out';
        el.style.transform = `perspective(800px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg) translateY(-4px)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transition = 'transform .4s ease';
        el.style.transform = '';
      });
    });
  };

  const initCursor = () => {
    if (!fine || reduced) return;
    const dot = $('.cursor-dot');
    const ring = $('.cursor-ring');
    document.documentElement.classList.add('has-cursor');
    let mx = 0, my = 0, rx = 0, ry = 0;
    window.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      document.documentElement.classList.add('cursor-active');
      dot.style.transform = `translate(${mx}px,${my}px)`;
    }, { passive: true });
    const loop = () => {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.transform = `translate(${rx}px,${ry}px)`;
      requestAnimationFrame(loop);
    };
    loop();
    document.addEventListener('mouseover', e => {
      ring.classList.toggle('hover', !!e.target.closest('a,button,.skill'));
    });
  };

  const initParticles = () => {
    const box = $('#particles');
    if (reduced) return;
    for (let i = 0; i < 14; i++) {
      const p = document.createElement('i');
      const size = 4 + Math.random() * 8;
      p.style.cssText = `width:${size}px;height:${size}px;left:${Math.random() * 100}%;top:${Math.random() * 100}%;--x:${(Math.random() - 0.5) * 50}px;--y:${(Math.random() - 0.5) * 50}px;--d:${4 + Math.random() * 5}s;animation-delay:${-Math.random() * 5}s`;
      box.appendChild(p);
    }
  };

  const initPhoto = () => {
    const img = $('.photo');
    img.addEventListener('error', () => {
      img.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#F8F7FF"/><circle cx="100" cy="78" r="38" fill="#A78BFA"/><path d="M30 190c0-42 32-64 70-64s70 22 70 64z" fill="#6C63FF"/></svg>'
      );
    }, { once: true });
  };

  const initFlip = () => {
    const flip = $('#flip');
    const front = $('#front');
    const back = $('#back');
    const set = flipped => {
      flip.classList.toggle('flipped', flipped);
      front.inert = flipped;
      back.inert = !flipped;
      const target = flipped ? $('#flipBack') : $('[data-flip]');
      setTimeout(() => target.focus({ preventScroll: true }), reduced ? 0 : 450);
    };
    $$('[data-flip]').forEach(b => b.addEventListener('click', () => set(true)));
    $('#flipBack').addEventListener('click', () => set(false));
  };

  $('#year').textContent = new Date().getFullYear();
  initReveal();
  initNav();
  initTimeline();
  initSkills();
  initTilt();
  initCursor();
  initParticles();
  initPhoto();
  initFlip();
})();
