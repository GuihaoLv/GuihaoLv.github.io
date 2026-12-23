/* main.js —— 全站脚本
   职责：主题切换 / 滚动显现 / 代码复制 / 滚动进度 / Hero 视差
         / 指针光斑 / 卡片倾斜 / 回到顶部
   全程无依赖、rAF 节流、尊重 prefers-reduced-motion 与触屏设备。 */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(pointer: fine)').matches;

  /* 1. 主题切换 */
  var toggle = document.querySelector('.theme-toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }

  /* 2. 滚动显现 */
  var reveals = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); io.unobserve(entry.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* 3. 代码复制 */
  document.querySelectorAll('.codeblock').forEach(function (block) {
    var btn = block.querySelector('.codeblock__copy');
    if (!btn) { return; }
    btn.addEventListener('click', function () {
      var code = block.querySelector('code');
      if (!code || !navigator.clipboard) { return; }
      navigator.clipboard.writeText(code.innerText).then(function () {
        btn.textContent = '已复制';
        btn.classList.add('is-copied');
        setTimeout(function () { btn.textContent = '复制'; btn.classList.remove('is-copied'); }, 1600);
      });
    });
  });

  /* 4. 滚动：进度条 + Hero 视差 + 回到顶部（合并为一个 rAF 回调） */
  var hero = document.querySelector('.hero');
  var progress = document.querySelector('.scroll-progress');
  var toTop = document.querySelector('.back-to-top');
  function onScroll() {
    var y = window.scrollY;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (hero && !reduced) { hero.style.setProperty('--scroll', Math.min(y / 700, 1).toFixed(3)); }
    if (progress) { progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0).toFixed(4) + ')'; }
    if (toTop) { toTop.classList.toggle('is-visible', y > 600); }
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(function () { onScroll(); ticking = false; });
    }
  }, { passive: true });
  onScroll();

  /* 5. 指针光斑（跟随鼠标，写 --mx/--my 到背景层） */
  var scene = document.querySelector('.bg-scene');
  if (scene && fine && !reduced) {
    var moving = false;
    window.addEventListener('pointermove', function (e) {
      if (!moving) {
        moving = true;
        requestAnimationFrame(function () {
          scene.style.setProperty('--mx', (e.clientX / window.innerWidth).toFixed(3));
          scene.style.setProperty('--my', (e.clientY / window.innerHeight).toFixed(3));
          moving = false;
        });
      }
    }, { passive: true });
  }

  /* 6. 项目卡片 3D 倾斜 */
  if (fine && !reduced) {
    document.querySelectorAll('.project').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--rx', (py * -2.5).toFixed(2) + 'deg');
        card.style.setProperty('--ry', (px * 3.5).toFixed(2) + 'deg');
      });
      card.addEventListener('pointerleave', function () {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }
})();