/*! Webgrade Page Builder | front-end runtime (animations, counters, lightbox) | https://webgrade.co.uk */
(function () {
  'use strict';
  window.WebgradeReady = true;
  var d = document, html = d.documentElement;
  html.classList.add('wgb-anim-on');

  function ready(fn) { if (d.readyState !== 'loading') fn(); else d.addEventListener('DOMContentLoaded', fn); }

  function countUp(el) {
    if (el.__wgbDone) return;
    el.__wgbDone = true;
    var raw = String(el.getAttribute('data-to') || '').trim();
    var target = parseFloat(raw.replace(/[^\d.\-]/g, ''));
    if (isNaN(target)) return;
    var decimals = (raw.split('.')[1] || '').replace(/\D/g, '').length;
    var grouped = /,/.test(raw);
    var dur = parseInt(el.getAttribute('data-dur'), 10) || 1600;
    var start = null;
    function fmt(n) {
      return grouped ? n.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) : n.toFixed(decimals);
    }
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(target * e);
      if (p < 1) requestAnimationFrame(step); else el.textContent = raw;
    }
    el.textContent = fmt(0);
    requestAnimationFrame(step);
  }

  function lightbox(gallery, index) {
    var links = Array.prototype.slice.call(gallery.querySelectorAll('a.wgb-g-item'));
    var i = index;
    var box = d.createElement('div');
    box.className = 'wgb-lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.innerHTML = '<img alt=""><button type="button" class="wgb-lb-x" aria-label="Close">×</button>' +
      (links.length > 1 ? '<button type="button" class="wgb-lb-p" aria-label="Previous">‹</button><button type="button" class="wgb-lb-n" aria-label="Next">›</button>' : '');
    var img = box.querySelector('img');
    function show() { img.src = links[i].getAttribute('href'); var a = links[i].querySelector('img'); img.alt = a ? a.alt : ''; }
    function close() { box.remove(); d.removeEventListener('keydown', key); html.style.overflow = ''; }
    function go(n) { i = (i + n + links.length) % links.length; show(); }
    function key(e) { if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }
    box.addEventListener('click', function (e) {
      if (e.target.classList.contains('wgb-lb-p')) go(-1);
      else if (e.target.classList.contains('wgb-lb-n')) go(1);
      else if (e.target !== img) close();
    });
    d.addEventListener('keydown', key);
    html.style.overflow = 'hidden';
    show();
    d.body.appendChild(box);
    box.querySelector('.wgb-lb-x').focus();
  }

  ready(function () {
    var anims = d.querySelectorAll('[data-wgb-anim]');
    var counters = d.querySelectorAll('.wgb-layout .wgb-count');
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!('IntersectionObserver' in window) || reduce) {
      Array.prototype.forEach.call(anims, function (el) { el.classList.add('wgb-in'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var el = en.target;
          io.unobserve(el);
          if (el.classList.contains('wgb-count')) { countUp(el); return; }
          var delay = parseInt(el.getAttribute('data-wgb-delay'), 10) || 0;
          setTimeout(function () { el.classList.add('wgb-in'); }, delay);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
      Array.prototype.forEach.call(anims, function (el) { io.observe(el); });
      Array.prototype.forEach.call(counters, function (el) { io.observe(el); });
    }

    d.addEventListener('click', function (e) {
      if (!e.target.closest || html.classList.contains('wgbx-editing')) return;
      var mb = e.target.closest('.wgb-map-btn');
      if (mb) { // Load the map only now, after the visitor asked for it.
        var m = mb.closest('[data-wgb-map]'), f = d.createElement('iframe');
        f.src = m.getAttribute('data-wgb-map'); f.title = m.getAttribute('data-title') || 'Map'; f.setAttribute('allowfullscreen', '');
        m.innerHTML = ''; m.appendChild(f); m.classList.remove('is-pending'); return;
      }
      var ax = e.target.closest('.wgb-alert-x');
      if (ax) { var al = ax.closest('.wgb-alert'), box = al.closest('.wgb-m') || al; box.style.display = 'none'; return; }
    });

    d.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('.wgb-gallery[data-lightbox] a.wgb-g-item');
      if (!a) return;
      e.preventDefault();
      var g = a.closest('.wgb-gallery');
      lightbox(g, Array.prototype.indexOf.call(g.querySelectorAll('a.wgb-g-item'), a));
    });
  });
})();
