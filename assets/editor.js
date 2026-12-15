/*!
 * Webgrade Page Builder | visual editor | https://webgrade.co.uk
 * Copyright Webgrade. Released under the GPL v2 or later.
 */
(function () {
  'use strict';

  // Config
  const CFG = Object.assign({
    mode: 'demo', postId: 0, title: 'Untitled page', data: null, revisions: [], library: [],
    savedAt: 0, exitUrl: '', restUrl: '', libraryUrl: '', nonce: '', assetsUrl: '', initialHtml: '',
    layout: 'theme', layouts: null, isTemplate: false, templateType: '', adminUrl: '', headerEditUrl: '', footerEditUrl: '',
    pro: false, proUrl: 'https://webgrade.co.uk/page-builder/pro/'
  }, window.WebgradeConfig || {});
  const DEMO = CFG.mode !== 'wp';
  const DEVS = ['desktop', 'tablet', 'mobile'];
  const DEV_W = { tablet: 768, mobile: 390 };
  const IMG = f => (CFG.assetsUrl || '') + 'img/' + f;
  const LAYOUT_OPTS = CFG.layouts || {
    theme: ['Theme default', 'Your theme’s header, footer and content area. Safest choice for blog posts.'],
    full: ['Full width', 'Theme header and footer, but no sidebar or boxed content, so rows can run edge to edge.'],
    canvas: ['Canvas (blank page)', 'A blank page. You design everything.'],
    canvas_hf: ['Canvas with site header & footer', 'A blank page wrapped in the header and footer you designed in Webgrade.']
  };

  // Utilities
  const $ = (s, e = document) => e.querySelector(s);
  const $$ = (s, e = document) => Array.from(e.querySelectorAll(s));
  const uid = () => 'x' + Math.random().toString(36).slice(2, 8);
  const clone = o => JSON.parse(JSON.stringify(o));
  const round2 = x => Math.round(x * 100) / 100;
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const isEmpty = v => v === undefined || v === null || v === '';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const cssVal = v => String(v).replace(/[;{}<>]/g, '');
  const cssUrl = u => 'url("' + String(u).replace(/["\\\n\r<>()]/g, '') + '")';
  const boxEmpty = b => ['t', 'r', 'b', 'l'].every(k => isEmpty(b[k]));
  const isBox = v => v && typeof v === 'object' && !Array.isArray(v) && ('t' in v || 'r' in v || 'b' in v || 'l' in v || 'u' in v);
  const el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } }
  };
  function safeUrl(u) {
    u = String(u || '').trim();
    if (!u) return '';
    if (/^data:image\//i.test(u)) return u;
    if (/^(https?:|mailto:|tel:)/i.test(u)) return u;
    if (/^[a-z][a-z0-9+.-]*:/i.test(u)) return '#';
    return u;
  }

  // Icons (stroke icons, 24 grid)
  const P = {
    zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    globe: '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    mail: '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>',
    message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    trending: '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    award: '<circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/>',
    smile: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    pin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    contrast: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none"/>',
    sun: '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    box: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>',
    chart: '<line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/>',
    search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
    code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
    pencil: '<path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>',
    grip: '<circle cx="9" cy="5" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="19" r="1"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    undo: '<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>',
    redo: '<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>',
    desktop: '<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>',
    tablet: '<rect x="4" y="2" width="16" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>',
    mobile: '<rect x="6" y="2" width="12" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    columns: '<path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7m0-18H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7m0-18v18"/>',
    type: '<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/>',
    text: '<line x1="17" y1="10" x2="3" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="3" y2="14"/><line x1="17" y1="18" x2="3" y2="18"/>',
    alignLeft: '<line x1="17" y1="10" x2="3" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="3" y2="14"/><line x1="17" y1="18" x2="3" y2="18"/>',
    alignCenter: '<line x1="18" y1="10" x2="6" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="3" y2="14"/><line x1="18" y1="18" x2="6" y2="18"/>',
    alignRight: '<line x1="21" y1="10" x2="7" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="3" y2="14"/><line x1="21" y1="18" x2="7" y2="18"/>',
    alignJustify: '<line x1="21" y1="10" x2="3" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="3" y2="14"/><line x1="21" y1="18" x2="3" y2="18"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>',
    button: '<rect x="3" y="8" width="18" height="8" rx="4"/>',
    video: '<circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/>',
    play: '<polygon points="6 4 20 12 6 20 6 4" fill="currentColor"/>',
    minus: '<line x1="3" y1="12" x2="21" y2="12"/>',
    spacer: '<polyline points="8 6 12 2 16 6"/><polyline points="8 18 12 22 16 18"/><line x1="12" y1="2" x2="12" y2="22"/>',
    list: '<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>',
    hash: '<line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/>',
    save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>',
    'arrow-up': '<line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>',
    'arrow-down': '<line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/>',
    more: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
    chev: '<polyline points="9 18 15 12 9 6"/>',
    chevDown: '<polyline points="6 9 12 15 18 9"/>',
    arrowLeft: '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>',
    arrowUp: '<line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>',
    arrowDown: '<line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    bookmark: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
    clipboard: '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/>',
    droplet: '<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>',
    command: '<path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3z"/>',
    page: '<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/>',
    history: '<path d="M3 3v5h5"/><path d="M3.05 13A9 9 0 1 0 6 5.3L3 8"/><polyline points="12 7 12 12 15 15"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
    home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    truck: '<rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    arrowRight: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
    checkCircle: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
    info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
    alert: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    xCircle: '<circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>',
    thumbsUp: '<path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/>',
    camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
    gift: '<polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>',
    tag: '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>',
    card: '<rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/>',
    coffee: '<path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/>',
    briefcase: '<rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>',
    dot: '<circle cx="12" cy="12" r="3.5" fill="currentColor"/>',
    map: '<polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/>',
    sliders: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>',
    bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
    flip: '<polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
    crosshair: '<circle cx="12" cy="12" r="10"/><line x1="22" y1="12" x2="18" y2="12"/><line x1="6" y1="12" x2="2" y2="12"/><line x1="12" y1="6" x2="12" y2="2"/><line x1="12" y1="22" x2="12" y2="18"/>',
    bars: '<line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="15" y2="12"/><line x1="3" y1="18" x2="18" y2="18"/>',
    facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
    instagram: '<rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>',
    linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
    youtube: '<path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/>',
    xsocial: '<path d="M4 4l6.6 8.7L4.3 20h1.9l5.3-6.1L16 20h4l-7-9.2L18.9 4H17l-4.9 5.6L8 4z"/>',
    tiktok: '<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.5 2.6 2.4 4.6 5 5"/>',
    whatsapp: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8c-1-.4-1.9-1.3-2.3-2.3l.8-1-1-2z"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    rocket: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
    sitemap: '<rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="17" width="6" height="5" rx="1"/><rect x="16" y="17" width="6" height="5" rx="1"/><path d="M12 7v5M5 17v-5h14v5"/>',
    laptop: '<rect x="4" y="4" width="16" height="12" rx="2"/><path d="M2 20h20"/>',
    fileCode: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M10 13l-2 2 2 2M14 13l2 2-2 2"/>',
    pie: '<path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>',
    cloudUp: '<polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/>',
    bag: '<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    handshake: '<path d="M11 17l2 2a1 1 0 1 0 3-3"/><path d="M14 14l2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="M21 3l1 11h-2"/><path d="M3 3L2 14l6.5 6.5a1 1 0 1 0 3-3"/><path d="M3 4h8"/>',
    listCheck: '<path d="M3 17l2 2 4-4"/><path d="M3 7l2 2 4-4"/><path d="M13 6h8M13 12h8M13 18h8"/>',
    google: '<path d="M20.6 10.2H12v3.6h4.9a5.4 5.4 0 1 1-1.5-5.6l2.6-2.6A9 9 0 1 0 21 12c0-.6-.1-1.2-.4-1.8z"/>',
    pinterest: '<circle cx="12" cy="12" r="10"/><path d="M10.2 21.5l2-8.4"/><path d="M9.6 14.6c-.9-.6-1.4-1.6-1.4-2.8a4.3 4.3 0 0 1 8.6 0c0 2.6-1.6 4.4-3.4 4.4-1 0-1.7-.7-1.5-1.7"/>'
  };
  const LOGO = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="8 10 333 332" width="30" height="30" aria-hidden="true"><defs><linearGradient id="wgbx-lg" x1="8" y1="0" x2="341" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#1b1a20"/><stop offset=".5" stop-color="#7c111c"/><stop offset="1" stop-color="#ec0623"/></linearGradient><mask id="wgbx-lm"><rect x="0" y="0" width="360" height="360" fill="#fff"/><path d="M-6 259 C 40 211, 98 167, 183 138 C 152 169, 121 211, 103 252 C 92 277, 86 302, 82 345 L -10 360 Z" fill="#000"/></mask></defs><circle cx="174.5" cy="175.5" r="166" fill="url(#wgbx-lg)" mask="url(#wgbx-lm)"/><path d="M272.0 136.0 Q210.1 131.9 203.4 128.0 Q198.1 125.8 225.0 95.0 Q194.2 121.9 192.0 116.6 Q188.1 109.9 184.0 48.0 Q179.9 109.9 176.0 116.6 Q173.8 121.9 143.0 95.0 Q169.9 125.8 164.6 128.0 Q160.0 132.2 103.0 136.0 Q160.0 139.8 164.6 144.0 Q170.4 145.9 144.4 175.6 Q174.1 149.6 176.0 155.4 Q180.2 159.7 184.0 216.0 Q187.8 159.7 192.0 155.4 Q193.9 149.6 223.6 175.6 Q197.6 145.9 203.4 144.0 Q210.1 140.1 272.0 136.0Z" fill="#fff"/></svg>';
  const svg = (n, s = 16) => `<svg class="wgbx-i" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;
  const cicon = n => `<svg class="wgb-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || P.star}</svg>`;
  // Social networks: [name, brand colour, icon].
  const SOCIAL = {
    facebook: ['Facebook', '#1877f2', 'facebook'], instagram: ['Instagram', '#e4405f', 'instagram'], xsocial: ['X (Twitter)', '#111111', 'xsocial'],
    linkedin: ['LinkedIn', '#0a66c2', 'linkedin'], youtube: ['YouTube', '#ff0000', 'youtube'], tiktok: ['TikTok', '#111111', 'tiktok'],
    whatsapp: ['WhatsApp', '#25d366', 'whatsapp'], pinterest: ['Pinterest', '#bd081c', 'pinterest'], email: ['Email', '#5f6368', 'mail'],
    phone: ['Phone', '#188038', 'phone'], website: ['Website', '#3c4043', 'globe']
  };
  const CICONS = ['zap', 'star', 'check', 'checkCircle', 'heart', 'shield', 'globe', 'clock', 'calendar', 'user', 'users', 'mail', 'phone', 'message', 'home', 'wrench', 'truck', 'briefcase', 'trending', 'layers', 'award', 'thumbsUp', 'smile', 'lock', 'pin', 'map', 'sun', 'target', 'box', 'gift', 'tag', 'card', 'coffee', 'camera', 'chart', 'search', 'grid', 'code', 'eye', 'pencil', 'info', 'alert', 'bell', 'arrowRight', 'external', 'dot', 'settings', 'rocket', 'sitemap', 'laptop', 'fileCode', 'pie', 'cloudUp', 'bag', 'handshake', 'listCheck', 'google', 'x', 'mobile', 'file', 'list', 'crosshair'];

  // Shared field groups
  const FONTS = [['', 'Theme default'], ['system-ui, -apple-system, "Segoe UI", Roboto, sans-serif', 'System sans'], ['"Helvetica Neue", Helvetica, Arial, sans-serif', 'Helvetica / Arial'], ['Georgia, "Times New Roman", serif', 'Georgia (serif)'], ['Palatino, "Palatino Linotype", "Book Antiqua", serif', 'Palatino (serif)'], ['"Trebuchet MS", sans-serif', 'Trebuchet'], ['ui-monospace, Menlo, Consolas, monospace', 'Monospace']].concat(Array.isArray(CFG.fonts) ? CFG.fonts.filter(f => Array.isArray(f) && f.length === 2) : []);
  const ALIGN4 = [['left', '', 'alignLeft'], ['center', '', 'alignCenter'], ['right', '', 'alignRight'], ['justify', '', 'alignJustify']];
  const ALIGN3 = ALIGN4.slice(0, 3);
  const THEME_SWATCHES = Array.isArray(CFG.swatches) ? CFG.swatches.map(x => Array.isArray(x) ? x : [x, x]).filter(x => typeof x[0] === 'string') : [];
  const SWATCHES = ['#000000', '#3c4043', '#5f6368', '#f1f3f4', '#ffffff', '#0176d3', '#004f8f', '#d2effe', '#d00a21', '#188038', '#e37400', '#9334e6'];
  const SHADOWS = { sm: '0 1px 3px rgba(0,0,0,.12)', md: '0 8px 24px rgba(15,23,42,.1)', lg: '0 18px 48px rgba(15,23,42,.16)', xl: '0 32px 80px rgba(15,23,42,.24)', glow: '0 0 0 4px rgba(1,118,211,.16),0 14px 36px rgba(1,118,211,.28)' };

  const TYPO = { title: 'Typography', css: 1, fields: [
    { k: 'color', t: 'color', l: 'Text colour' },
    { k: 'fontFamily', t: 'select', l: 'Font family', o: FONTS },
    { k: 'fontSize', t: 'unit', l: 'Font size', r: 1, u: ['px', 'rem', 'em', 'vw'], min: 8, max: 120 },
    { k: 'fontWeight', t: 'select', l: 'Weight', o: [['', 'Default'], ['300', 'Light'], ['400', 'Regular'], ['500', 'Medium'], ['600', 'Semibold'], ['700', 'Bold'], ['800', 'Extra bold'], ['900', 'Black']] },
    { k: 'lineHeight', t: 'unit', l: 'Line height', r: 1, u: ['', 'px', 'em'], min: 0.8, max: 3, step: 0.05 },
    { k: 'letterSpacing', t: 'unit', l: 'Letter spacing', u: ['px', 'em'], min: -5, max: 20, step: 0.1 },
    { k: 'textAlign', t: 'choice', l: 'Alignment', r: 1, o: ALIGN4 },
    { k: 'textTransform', t: 'select', l: 'Transform', o: [['', 'None'], ['uppercase', 'UPPERCASE'], ['lowercase', 'lowercase'], ['capitalize', 'Capitalize']] }
  ] };
  // Links get their own group so they're easy to find. Blank follows the theme's link colours.
  const LINKS = { title: 'Links', css: 1, fields: [
    { k: 'linkColor', t: 'color', l: 'Link colour', help: 'For links inside text. Leave blank to use the theme’s link colour. Buttons keep their own colours.' },
    { k: 'linkHover', t: 'color', l: 'Link hover colour', help: 'When the mouse is over the link.' },
    { k: 'linkDecor', t: 'select', l: 'Link underline', o: [['', 'Theme default'], ['underline', 'Always'], ['hover', 'Only on hover'], ['none', 'Never']] }
  ] };
  const isGrad = n => val(n, 'bgType') === 'gradient';
  const isImg = n => val(n, 'bgType') === 'image';
  const BG = { title: 'Background', css: 1, fields: [
    { k: 'bgType', t: 'choice', l: 'Type', o: [['none', 'None'], ['color', 'Colour'], ['gradient', 'Gradient'], ['image', 'Image']] },
    { k: 'bgColor', t: 'color', l: 'Colour', show: n => ['color', 'image'].includes(val(n, 'bgType')) },
    { k: 'gradA', t: 'color', l: 'Gradient start', show: isGrad },
    { k: 'gradB', t: 'color', l: 'Gradient end', show: isGrad },
    { k: 'gradAngle', t: 'unit', l: 'Angle', u: ['deg'], min: 0, max: 360, show: isGrad },
    { k: 'bgImage', t: 'image', l: 'Image', show: isImg },
    { k: 'bgSize', t: 'select', l: 'Size', o: [['cover', 'Cover'], ['contain', 'Contain'], ['auto', 'Original']], show: isImg },
    { k: 'bgPos', t: 'select', l: 'Position', o: [['center', 'Centre'], ['top', 'Top'], ['bottom', 'Bottom'], ['left', 'Left'], ['right', 'Right']], show: isImg },
    { k: 'bgFixed', t: 'toggle', l: 'Parallax (fixed background)', show: isImg },
    { k: 'overlay', t: 'color', l: 'Overlay colour', show: n => n.k !== 'mod' },
    { k: 'overlayOpacity', t: 'unit', l: 'Overlay opacity', u: [''], min: 0, max: 1, step: 0.05, show: n => n.k !== 'mod' && !isEmpty(val(n, 'overlay')) }
  ] };
  const SPACING = { title: 'Spacing', css: 1, fields: [
    { k: 'padding', t: 'box', l: 'Padding', r: 1 },
    { k: 'margin', t: 'box', l: 'Margin', r: 1 }
  ] };
  const BORDER = { title: 'Border & shadow', css: 1, fields: [
    { k: 'borderWidth', t: 'unit', l: 'Border width', u: ['px'], min: 0, max: 20 },
    { k: 'borderStyle', t: 'select', l: 'Border style', o: [['solid', 'Solid'], ['dashed', 'Dashed'], ['dotted', 'Dotted'], ['double', 'Double']], show: n => !isEmpty(val(n, 'borderWidth')) },
    { k: 'borderColor', t: 'color', l: 'Border colour', show: n => !isEmpty(val(n, 'borderWidth')) },
    { k: 'radius', t: 'unit', l: 'Corner radius', r: 1, u: ['px', '%', 'rem'], min: 0, max: 80 },
    { k: 'shadow', t: 'select', l: 'Shadow', o: [['', 'None'], ['sm', 'Subtle'], ['md', 'Medium'], ['lg', 'Large'], ['xl', 'Dramatic'], ['glow', 'Accent glow']] }
  ] };
  const SIZE = { title: 'Size & position', css: 1, fields: [
    { k: 'maxWidth', t: 'unit', l: 'Max width', r: 1, u: ['px', '%', 'rem', 'ch'], min: 0, max: 1600 },
    { k: 'blockAlign', t: 'choice', l: 'Horizontal position', o: ALIGN3, show: n => !isEmpty(val(n, 'maxWidth')) || !isEmpty(val(n, 'maxWidth_tablet')) || !isEmpty(val(n, 'maxWidth_mobile')) },
    { k: 'zIndex', t: 'unit', l: 'Z-index', u: [''], min: -10, max: 100 }
  ] };
  const ADV = { title: 'Advanced', fields: [
    { k: 'anim', t: 'select', l: 'Entrance animation', o: [['none', 'None'], ['fade-in', 'Fade in'], ['fade-up', 'Fade up'], ['fade-down', 'Fade down'], ['slide-left', 'Slide in from left'], ['slide-right', 'Slide in from right'], ['zoom-in', 'Zoom in']] },
    { k: 'animDelay', t: 'unit', l: 'Animation delay', u: ['ms'], min: 0, max: 2000, step: 50, show: n => !isEmpty(val(n, 'anim')) && val(n, 'anim') !== 'none' },
    { k: 'hideDesktop', t: 'toggle', l: 'Hide on desktop', css: 1 },
    { k: 'hideTablet', t: 'toggle', l: 'Hide on tablet', css: 1 },
    { k: 'hideMobile', t: 'toggle', l: 'Hide on mobile', css: 1 },
    { k: 'cssId', t: 'text', l: 'CSS ID', ph: 'e.g. pricing', help: 'Lets you link to this element with #pricing.' },
    { k: 'cssClass', t: 'text', l: 'CSS classes', ph: 'space separated' },
    { k: 'customCss', t: 'code', l: 'Custom CSS', css: 1, ph: 'selector { color: red; }\nselector:hover { opacity: .9; }', help: 'Use <code>selector</code> to target this element only.' }
  ] };

  const GRID_O = [['auto', 'Auto'], ['same', 'As on computers'], ['1', '1 per line'], ['2', '2 per line'], ['3', '3 per line']];
  const STACK_O = [['mobile', 'Mobile'], ['tablet', 'Tablet & mobile'], ['never', 'Never']];
  const ROW_DEF = { width: 'boxed', maxWidth: '1140px', gap: '32px', gap_mobile: '24px', stack: 'mobile', tag: 'section', valign: 'flex-start', padding: { t: '80', r: '24', b: '80', l: '24', u: 'px' }, padding_mobile: { t: '56', r: '20', b: '56', l: '20', u: 'px' }, bgType: 'none', overlayOpacity: '0.55', gradAngle: '135deg', gradA: '#0176d3', gradB: '#004f8f', bgSize: 'cover', bgPos: 'center', anim: 'none' };
  const COL_DEF = { valign: 'flex-start', mgap: '20px', bgType: 'none', overlayOpacity: '0.55', gradAngle: '135deg', gradA: '#0176d3', gradB: '#004f8f', bgSize: 'cover', bgPos: 'center', anim: 'none' };
  const MOD_COMMON_DEF = { bgType: 'none', gradAngle: '135deg', gradA: '#0176d3', gradB: '#004f8f', bgSize: 'cover', bgPos: 'center', anim: 'none' };
  const ROW_FIELDS = [
    { k: '_layout', t: 'layout', l: 'Columns' },
    { k: 'width', t: 'choice', l: 'Content width', o: [['boxed', 'Boxed'], ['full', 'Full width']], css: 1 },
    { k: 'maxWidth', t: 'unit', l: 'Boxed width', r: 1, u: ['px', '%', 'vw'], min: 320, max: 1920, css: 1, show: n => val(n, 'width') !== 'full' },
    { k: 'gap', t: 'unit', l: 'Column gap', r: 1, u: ['px', 'rem', '%'], min: 0, max: 160, css: 1 },
    { k: 'fullHeight', t: 'toggle', l: 'Fill the screen height', css: 1 },
    { k: 'minHeight', t: 'unit', l: 'Minimum height', r: 1, u: ['px', 'vh'], min: 0, max: 1200, css: 1, show: n => !val(n, 'fullHeight') },
    { k: 'valign', t: 'choice', l: 'Vertical position', o: [['flex-start', 'Top'], ['center', 'Middle'], ['flex-end', 'Bottom']], css: 1 },
    { k: 'colsAlign', t: 'choice', l: 'Columns', r: 1, o: [['stretch', 'Equal height'], ['flex-start', 'Top'], ['center', 'Middle'], ['flex-end', 'Bottom']], css: 1 },
    { k: 'stack', t: 'select', l: 'Stack columns on', o: STACK_O, css: 1 },
    { k: 'gridT', t: 'select', l: 'Columns per line on tablets', o: GRID_O, css: 1, help: 'Auto follows “Stack columns on”.' },
    { k: 'gridM', t: 'select', l: 'Columns per line on phones', o: GRID_O, css: 1 },
    { k: 'reverseD', t: 'toggle', l: 'Reverse columns when side by side', help: 'Swaps them round on computers, and on tablets when they sit side by side.', css: 1 },
    { k: 'reverse', t: 'toggle', l: 'Reverse columns when stacked', help: 'Changes which column comes first once they sit one under another, usually on phones.', css: 1 },
    { k: 'tag', t: 'select', l: 'HTML tag', o: [['section', 'section'], ['div', 'div'], ['article', 'article'], ['aside', 'aside'], ['header', 'header'], ['footer', 'footer'], ['nav', 'nav']] },
    { k: 'sticky', t: 'toggle', l: 'Sticky at top (great for headers)', css: 1 }
  ];
  const COL_FIELDS = [
    { k: 'valign', t: 'choice', l: 'Vertical alignment', r: 1, o: [['flex-start', 'Top'], ['center', 'Middle'], ['flex-end', 'Bottom'], ['space-between', 'Spread']], css: 1 },
    { k: 'mgap', t: 'unit', l: 'Space between modules', r: 1, u: ['px', 'rem'], min: 0, max: 120, css: 1 },
    { k: 'colAlign', t: 'choice', l: 'Content alignment', r: 1, o: [['stretch', 'Fill'], ['flex-start', 'Start'], ['center', 'Centre'], ['flex-end', 'End']], css: 1 },
    { k: 'cdir', t: 'choice', l: 'Modules', r: 1, o: [['column', 'One under another'], ['row', 'Side by side']], css: 1, help: 'Side by side suits headers: logo, menu and buttons on one line.' },
    { k: 'rjust', t: 'choice', l: 'Line up', r: 1, o: [['flex-start', 'Start'], ['center', 'Centre'], ['flex-end', 'End'], ['space-between', 'Spread']], css: 1, show: n => ['', '_tablet', '_mobile'].some(d => val(n, 'cdir' + d) === 'row') },
    { k: 'fit', t: 'toggle', l: 'Width fits the content', css: 1, help: 'The other columns share the space that is left.' }
  ];

  // Module registry
  const JUSTIFY = { left: 'flex-start', center: 'center', right: 'flex-end', justify: 'stretch' };
  const MOD = {
    heading: {
      label: 'Heading', icon: 'type', cat: 'Basic',
      def: { text: 'Your heading goes here', tag: 'h2', link: '' },
      fresh: { text: '' },
      content: [
        { k: 'text', t: 'text', l: 'Heading text', help: 'Tip: click the heading on the page to type directly.' },
        { k: 'tag', t: 'choice', l: 'HTML tag', o: [['h1', 'H1'], ['h2', 'H2'], ['h3', 'H3'], ['h4', 'H4'], ['h5', 'H5'], ['h6', 'H6'], ['p', 'P']] },
        { k: 'link', t: 'text', l: 'Link', ph: 'https://' }
      ],
      render(n, v, f, E) {
        const tag = /^(h[1-6]|p)$/.test(v('tag')) ? v('tag') : 'h2';
        const link = safeUrl(v('link'));
        const inner = v('text') || '';
        if (!E && !inner) return '';
        return `<${tag} class="wgb-t wgb-heading"${f('text', 1)}>${!E && link ? `<a href="${esc(link)}">${inner}</a>` : inner}</${tag}>`;
      }
    },
    text: {
      label: 'Text', icon: 'text', cat: 'Basic',
      def: { html: '<p>Click here and start typing. Select a few words to make them bold, italic or a link.</p>', tcols: '1', dropcap: false },
      fresh: { html: '' },
      content: [
        { k: 'html', t: 'rich', l: 'Content' },
        { k: 'tcols', t: 'choice', l: 'Text columns', r: 1, o: [['1', '1'], ['2', '2'], ['3', '3']], css: 1 },
        { k: 'dropcap', t: 'toggle', l: 'Drop cap', css: 1 }
      ],
      render: (n, v, f, E) => !E && !v('html') ? '' : `<div class="wgb-t wgb-text"${f('html', 1)}>${v('html') || ''}</div>`,
      css(n, c) {
        const tc = c.V('tcols');
        if (tc) c.add(c.sel + ' .wgb-text', [tc === '1' ? (c.dev === 'desktop' ? '' : 'column-count:1') : `column-count:${parseInt(tc, 10) || 1};column-gap:2.2em`]);
        if (c.B('dropcap')) c.add(c.sel + ' .wgb-text > p:first-child::first-letter', ['float:left', 'font-size:3.4em', 'line-height:.86', 'margin:.06em .12em 0 0', 'font-weight:700']);
      }
    },
    button: {
      label: 'Button', icon: 'button', cat: 'Basic', typo: 'wrap',
      def: { items: [{ text: 'Click me', url: '#', style: 'primary', newtab: false }], size: 'md' },
      fresh: { items: [{ text: '', url: '', style: 'primary', newtab: false }] },
      content: [
        { k: 'items', t: 'repeater', l: 'Buttons', title: 'text', add: { text: 'Another button', url: '#', style: 'outline', newtab: false }, sub: [
          { k: 'text', t: 'text', l: 'Label' },
          { k: 'url', t: 'text', l: 'Link', ph: 'https://' },
          { k: 'style', t: 'select', l: 'Style', o: [['primary', 'Filled'], ['outline', 'Outline'], ['ghost', 'Text link']] },
          { k: 'newtab', t: 'toggle', l: 'Open in new tab' }
        ] },
        { k: 'size', t: 'choice', l: 'Size', o: [['sm', 'Small'], ['md', 'Medium'], ['lg', 'Large']] }
      ],
      style: [{ title: 'Button colours', css: 1, fields: [
        { k: 'btnBg', t: 'color', l: 'Accent colour' },
        { k: 'btnColor', t: 'color', l: 'Label colour' },
        { k: 'btnHoverBg', t: 'color', l: 'Hover accent' },
        { k: 'btnHoverColor', t: 'color', l: 'Hover label' },
        { k: 'btnRadius', t: 'unit', l: 'Corner radius', u: ['px', 'rem'], min: 0, max: 60 }
      ] }],
      render(n, v, f, E) {
        const items = v('items') || [];
        if (!E && !items.some(it => it.text)) return '';
        return `<div class="wgb-buttons wgb-btn-${esc(v('size') || 'md')}">${items.map((it, i) => !E && !it.text ? '' : `<a class="wgb-btn wgb-btn-${esc(it.style || 'primary')}" href="${esc(safeUrl(it.url) || '#')}"${it.newtab && !E ? ' target="_blank" rel="noopener"' : ''}><span${f('items.' + i + '.text')}>${esc(it.text)}</span></a>`).join('')}</div>`;
      },
      css(n, c) {
        const ta = c.V('textAlign');
        if (ta) { c.add(c.sel + ' .wgb-buttons', [`justify-content:${JUSTIFY[ta] || 'flex-start'}`]); c.add(c.sel + ' .wgb-btn', [ta === 'justify' ? 'flex:1' : (c.dev === 'desktop' ? '' : 'flex:0 1 auto')]); }
        if (c.dev !== 'desktop') return;
        const bg = c.B('btnBg'), col = c.B('btnColor'), hb = c.B('btnHoverBg'), hc = c.B('btnHoverColor'), rad = c.B('btnRadius');
        const s = c.sel;
        if (rad) c.add(s + ' .wgb-btn', [`border-radius:${cssVal(rad)}`]);
        if (bg) {
          c.add(s + ' .wgb-btn-primary', [`background:${cssVal(bg)}`, `border-color:${cssVal(bg)}`]);
          c.add(s + ' .wgb-btn-outline', [`color:${cssVal(bg)}`, `border-color:${cssVal(bg)}`]);
          c.add(s + ' .wgb-btn-ghost', [`color:${cssVal(bg)}`]);
          c.add(s + ' .wgb-btn-outline:hover', [`background:${cssVal(bg)}`, `color:${cssVal(col || '#fff')}`]);
        }
        if (col) c.add(s + ' .wgb-btn-primary', [`color:${cssVal(col)}`]);
        if (hb) c.add(s + ' .wgb-btn-primary:hover', [`background:${cssVal(hb)}`, `border-color:${cssVal(hb)}`]);
        if (hc) c.add([s + ' .wgb-btn-primary:hover', s + ' .wgb-btn-outline:hover'], [`color:${cssVal(hc)}`]);
      }
    },
    image: {
      label: 'Image', icon: 'image', cat: 'Basic',
      def: { src: IMG('placeholder.svg'), alt: '', caption: '', link: '', newtab: false, hover: 'none' },
      content: [
        { k: 'src', t: 'image', l: 'Image' },
        { k: 'alt', t: 'text', l: 'Alt text', help: 'Describe the image for screen readers and search engines.' },
        { k: 'caption', t: 'text', l: 'Caption' },
        { k: 'link', t: 'text', l: 'Link', ph: 'https://' },
        { k: 'newtab', t: 'toggle', l: 'Open link in new tab', show: n => !isEmpty(val(n, 'link')) }
      ],
      style: [{ title: 'Image', css: 1, fields: [
        { k: 'imgWidth', t: 'unit', l: 'Width', r: 1, u: ['%', 'px'], min: 0, max: 100 },
        { k: 'imgRadius', t: 'unit', l: 'Corner radius', u: ['px', '%'], min: 0, max: 200 },
        { k: 'hover', t: 'select', l: 'Hover effect', css: 0, o: [['none', 'None'], ['zoom', 'Zoom'], ['lift', 'Lift'], ['gray', 'Greyscale to colour']] }
      ] }],
      render(n, v, f, E) {
        const src = safeUrl(v('src'));
        if (!src) return E ? `<div class="wgbx wgbx-ph">${svg('image', 28)}<span>Choose an image in settings</span></div>` : '';
        let img = `<img src="${esc(src)}" alt="${esc(v('alt'))}" loading="lazy" decoding="async">`;
        const link = safeUrl(v('link'));
        if (link && !E) img = `<a href="${esc(link)}"${v('newtab') ? ' target="_blank" rel="noopener"' : ''}>${img}</a>`;
        const cap = v('caption');
        return `<figure class="wgb-image wgb-hover-${esc(v('hover') || 'none')}"><span class="wgb-img-frame">${img}</span>${cap ? `<figcaption class="wgb-t wgb-caption"${f('caption')}>${esc(cap)}</figcaption>` : ''}</figure>`;
      },
      css(n, c) {
        const w = c.V('imgWidth');
        if (w) { c.add(c.sel + ' .wgb-img-frame', [`width:${cssVal(w)}`]); c.add(c.sel + ' .wgb-img-frame img', ['width:100%']); }
        c.add(c.sel + ' .wgb-img-frame', [c.B('imgRadius') ? `border-radius:${cssVal(c.B('imgRadius'))}` : '']);
      }
    },
    divider: {
      label: 'Divider', icon: 'minus', cat: 'Basic', noTypo: 1,
      def: { dstyle: 'solid', dweight: '1px', dcolor: 'rgba(127,127,127,.3)', dwidth: '100%', dalign: 'center' },
      content: [
        { k: 'dstyle', t: 'choice', l: 'Style', css: 1, o: [['solid', 'Solid'], ['dashed', 'Dashed'], ['dotted', 'Dotted'], ['double', 'Double']] },
        { k: 'dweight', t: 'unit', l: 'Thickness', u: ['px'], min: 1, max: 20, css: 1 },
        { k: 'dcolor', t: 'color', l: 'Colour', css: 1 },
        { k: 'dwidth', t: 'unit', l: 'Width', r: 1, u: ['%', 'px'], min: 0, max: 100, css: 1 },
        { k: 'dalign', t: 'choice', l: 'Alignment', o: ALIGN3, css: 1 }
      ],
      render: () => '<div class="wgb-divider"><span></span></div>',
      css(n, c) {
        const s = c.sel + ' .wgb-divider span';
        if (c.dev === 'desktop') {
          const a = c.B('dalign');
          c.add(s, [`border-top:${cssVal(c.B('dweight') || '1px')} ${cssVal(c.B('dstyle') || 'solid')} ${cssVal(c.B('dcolor') || 'currentColor')}`, a === 'left' ? 'margin-left:0;margin-right:auto' : a === 'right' ? 'margin-left:auto;margin-right:0' : '']);
        }
        c.add(s, [c.V('dwidth') ? `width:${cssVal(c.V('dwidth'))}` : '']);
      }
    },
    spacer: {
      label: 'Spacer', icon: 'spacer', cat: 'Basic', noTypo: 1,
      def: { height: '48px' },
      content: [{ k: 'height', t: 'unit', l: 'Height', r: 1, u: ['px', 'vh', 'rem'], min: 0, max: 400, css: 1 }],
      render: () => '<div class="wgb-spacer" aria-hidden="true"></div>',
      css(n, c) { c.add(c.sel + ' .wgb-spacer', [c.V('height') ? `height:${cssVal(c.V('height'))}` : '']); }
    },
    video: {
      label: 'Video', icon: 'video', cat: 'Media', noTypo: 1,
      def: { url: '', ratio: '16/9' },
      content: [
        { k: 'url', t: 'text', l: 'Video URL', ph: 'YouTube, Vimeo or .mp4 link' },
        { k: 'ratio', t: 'select', l: 'Aspect ratio', css: 1, o: [['16/9', '16:9'], ['4/3', '4:3'], ['1/1', '1:1'], ['9/16', '9:16 vertical'], ['21/9', '21:9 cinema']] }
      ],
      render(n, v, f, E) {
        const u = String(v('url') || '').trim();
        const ph = msg => E ? `<div class="wgbx wgbx-ph wgbx-ph-video">${svg('video', 28)}<span>${msg}</span></div>` : '';
        if (!u) return ph('Paste a YouTube or Vimeo link in settings');
        const yt = u.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/);
        const vm = u.match(/vimeo\.com\/(?:video\/)?(\d+)/);
        const allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
        let inner;
        if (yt) inner = E ? `<img src="https://i.ytimg.com/vi/${yt[1]}/hqdefault.jpg" alt=""><span class="wgbx-play">${svg('play', 22)}</span>` : `<iframe src="https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0" title="YouTube video" loading="lazy" allow="${allow}" allowfullscreen></iframe>`;
        else if (vm) inner = `<iframe src="https://player.vimeo.com/video/${vm[1]}" title="Vimeo video" loading="lazy" allow="${allow}" allowfullscreen></iframe>`;
        else if (/\.(mp4|webm|ogg|mov)(\?|#|$)/i.test(u)) inner = `<video src="${esc(safeUrl(u))}" controls playsinline preload="metadata"></video>`;
        else return ph('That link isn’t a YouTube, Vimeo or video file');
        return `<div class="wgb-video">${inner}</div>`;
      },
      css(n, c) { if (c.dev === 'desktop' && c.B('ratio')) c.add(c.sel + ' .wgb-video', [`aspect-ratio:${cssVal(c.B('ratio'))}`]); }
    },
    gallery: {
      label: 'Gallery', icon: 'grid', cat: 'Media', noTypo: 1,
      def: { images: [1, 2, 3, 4, 5, 6].map(i => IMG('gallery-' + i + '.svg')).join('\n'), gcols: '3', gcols_mobile: '2', ggap: '12px', ratio: '1/1', lightbox: true, gradius: '10px' },
      content: [
        { k: 'images', t: 'gallery', l: 'Images' },
        { k: 'gcols', t: 'choice', l: 'Columns', r: 1, css: 1, o: [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5'], ['6', '6']] },
        { k: 'ratio', t: 'select', l: 'Crop', css: 1, o: [['1/1', 'Square'], ['4/3', 'Landscape 4:3'], ['3/4', 'Portrait 3:4'], ['16/9', 'Wide 16:9'], ['auto', 'Original']] },
        { k: 'lightbox', t: 'toggle', l: 'Open images in a lightbox' }
      ],
      style: [{ title: 'Grid', css: 1, fields: [
        { k: 'ggap', t: 'unit', l: 'Gap', r: 1, u: ['px', 'rem'], min: 0, max: 60 },
        { k: 'gradius', t: 'unit', l: 'Corner radius', u: ['px', '%'], min: 0, max: 60 }
      ] }],
      render(n, v, f, E) {
        const list = String(v('images') || '').split(/\n+/).map(s => s.trim()).filter(Boolean);
        if (!list.length) return E ? `<div class="wgbx wgbx-ph">${svg('grid', 28)}<span>Add images in settings</span></div>` : '';
        const lb = v('lightbox');
        return `<div class="wgb-gallery"${lb ? ' data-lightbox="1"' : ''}>${list.map(u => { u = esc(safeUrl(u)); return lb && !E ? `<a class="wgb-g-item" href="${u}"><img src="${u}" alt="" loading="lazy"></a>` : `<span class="wgb-g-item"><img src="${u}" alt="" loading="lazy"></span>`; }).join('')}</div>`;
      },
      css(n, c) {
        const g = c.V('gcols');
        c.add(c.sel + ' .wgb-gallery', [g ? `grid-template-columns:repeat(${parseInt(g, 10) || 3},minmax(0,1fr))` : '', c.V('ggap') ? `gap:${cssVal(c.V('ggap'))}` : '']);
        if (c.dev === 'desktop') {
          const r = c.B('ratio');
          if (r && r !== 'auto') c.add(c.sel + ' .wgb-g-item img', [`aspect-ratio:${cssVal(r)}`, 'object-fit:cover']);
          if (c.B('gradius')) c.add(c.sel + ' .wgb-g-item', [`border-radius:${cssVal(c.B('gradius'))}`]);
        }
      }
    },
    iconbox: {
      label: 'Icon Box', icon: 'star', cat: 'Content',
      fresh: { title: '', text: '' },
      def: { icon: 'zap', title: 'Feature title', text: 'A sentence or two about what this does for your customer.', layout: 'top', link: '', iconColor: '#0176d3', iconBg: 'rgba(1,118,211,.12)', iconSize: '26px', iconShape: 'rounded' },
      content: [
        { k: 'icon', t: 'icon', l: 'Icon' },
        { k: 'title', t: 'text', l: 'Title' },
        { k: 'text', t: 'textarea', l: 'Description' },
        { k: 'num', t: 'text', l: 'Number instead of icon', ph: 'e.g. 1', help: 'Shows a number in the icon spot, handy for steps.' },
        { k: 'layout', t: 'choice', l: 'Icon position', o: [['top', 'Top'], ['left', 'Left']] },
        { k: 'ttag', t: 'select', l: 'Title tag', o: [['h3', 'H3'], ['h2', 'H2'], ['h4', 'H4'], ['h5', 'H5'], ['p', 'Paragraph']] },
        { k: 'link', t: 'text', l: 'Title link', ph: 'https://' }
      ],
      style: [{ title: 'Icon', css: 1, fields: [
        { k: 'iconColor', t: 'color', l: 'Icon colour' },
        { k: 'iconBg', t: 'color', l: 'Icon background', show: n => val(n, 'iconShape') !== 'none' },
        { k: 'iconSize', t: 'unit', l: 'Icon size', r: 1, u: ['px', 'rem'], min: 12, max: 96 },
        { k: 'iconShape', t: 'choice', l: 'Shape', css: 0, o: [['none', 'None'], ['rounded', 'Rounded'], ['circle', 'Circle']] }
      ] }],
      render(n, v, f, E) {
        const link = safeUrl(v('link'));
        const title = esc(v('title'));
        const tt = /^(h[2-5]|p)$/.test(v('ttag') || '') ? v('ttag') : 'h3', num = String(v('num') || '').trim().slice(0, 4);
        return `<div class="wgb-iconbox wgb-ib-${esc(v('layout') || 'top')}"><div class="wgb-ib-icon wgb-shape-${esc(v('iconShape') || 'rounded')}">${num ? `<span class="wgb-ib-num">${esc(num)}</span>` : cicon(v('icon'))}</div><div class="wgb-ib-body">${E || title ? `<${tt} class="wgb-t wgb-ib-title"${f('title')}>${!E && link ? `<a href="${esc(link)}">${title}</a>` : title}</${tt}>` : ''}${E || v('text') ? `<div class="wgb-t wgb-ib-text"${f('text', 1)}>${v('text') || ''}</div>` : ''}</div></div>`;
      },
      css(n, c) {
        const s = c.sel;
        if (c.dev === 'desktop') c.add(s + ' .wgb-ib-icon', [c.B('iconColor') ? `color:${cssVal(c.B('iconColor'))}` : '', c.B('iconShape') !== 'none' && c.B('iconBg') ? `background:${cssVal(c.B('iconBg'))}` : '']);
        const sz = c.V('iconSize');
        if (sz) c.add(s + ' .wgb-ib-icon .wgb-icon', [`width:${cssVal(sz)}`, `height:${cssVal(sz)}`]);
        if (sz) c.add(s + ' .wgb-ib-num', [`font-size:${cssVal(sz)}`]);
        const ta = c.V('textAlign');
        if (ta) c.add(s + ' .wgb-ib-top', [`align-items:${JUSTIFY[ta] === 'stretch' ? 'flex-start' : JUSTIFY[ta]}`]);
      }
    },
    accordion: {
      label: 'Accordion', icon: 'list', cat: 'Content',
      def: { items: [
        { title: 'First question', content: 'Write the answer here. Keep it short; people skim.' },
        { title: 'Second question', content: 'Click any title or answer on the page to edit it. Add or reorder items in the settings panel.' },
        { title: 'Third question', content: 'Each item opens with a click or the keyboard, and screen readers announce it properly.' }
      ], open: 'first', astyle: 'boxed' },
      fresh: { items: [{ title: '', content: '' }, { title: '', content: '' }, { title: '', content: '' }] },
      content: [
        { k: 'items', t: 'repeater', l: 'Items', title: 'title', add: { title: '', content: '' }, sub: [
          { k: 'title', t: 'text', l: 'Title' },
          { k: 'content', t: 'textarea', l: 'Content' }
        ] },
        { k: 'open', t: 'select', l: 'Initially open', o: [['first', 'First item'], ['none', 'None'], ['all', 'All items']] },
        { k: 'astyle', t: 'choice', l: 'Style', o: [['boxed', 'Boxed'], ['minimal', 'Minimal']] }
      ],
      style: [{ title: 'Accordion', css: 1, fields: [
        { k: 'accent', t: 'color', l: 'Accent colour' },
        { k: 'itemBg', t: 'color', l: 'Item background' }
      ] }],
      render(n, v, f, E) {
        const open = v('open');
        return `<div class="wgb-acc wgb-acc-${esc(v('astyle') || 'boxed')}">${(v('items') || []).filter(it => E || it.title).map((it, i) => `<details class="wgb-acc-item"${open === 'all' || (open === 'first' && i === 0) ? ' open' : ''}><summary class="wgb-acc-title"><span class="wgb-t"${f('items.' + i + '.title')}>${esc(it.title)}</span><i class="wgb-acc-icon" aria-hidden="true"></i></summary><div class="wgb-acc-body wgb-t"${f('items.' + i + '.content', 1)}>${it.content || ''}</div></details>`).join('')}</div>`;
      },
      css(n, c) {
        if (c.dev !== 'desktop') return;
        const a = c.B('accent'), b = c.B('itemBg');
        if (a) c.add([c.sel + ' .wgb-acc-icon', c.sel + ' details[open] > .wgb-acc-title .wgb-t'], [`color:${cssVal(a)}`]);
        if (b) c.add(c.sel + ' .wgb-acc-item', [`background:${cssVal(b)}`]);
      }
    },
    counter: {
      label: 'Counter', icon: 'hash', cat: 'Content',
      def: { to: '250', prefix: '', suffix: '', label: 'Projects delivered', dur: '1600ms', numSize: '52px' },
      fresh: { to: '100', label: '' },
      content: [
        { k: 'to', t: 'text', l: 'Number' },
        { k: 'prefix', t: 'text', l: 'Prefix', ph: 'e.g. $' },
        { k: 'suffix', t: 'text', l: 'Suffix', ph: 'e.g. + or %' },
        { k: 'label', t: 'text', l: 'Label' },
        { k: 'dur', t: 'unit', l: 'Count-up duration', u: ['ms'], min: 200, max: 5000, step: 100 }
      ],
      style: [{ title: 'Number', css: 1, fields: [
        { k: 'numColor', t: 'color', l: 'Number colour' },
        { k: 'numSize', t: 'unit', l: 'Number size', r: 1, u: ['px', 'rem'], min: 12, max: 160 }
      ] }],
      render(n, v, f, E) {
        const lab = v('label');
        return `<div class="wgb-counter"><div class="wgb-counter-num">${esc(v('prefix'))}<span class="wgb-count" data-to="${esc(v('to'))}" data-dur="${parseInt(v('dur'), 10) || 1600}">${esc(v('to'))}</span>${esc(v('suffix'))}</div>${lab || E ? `<div class="wgb-t wgb-counter-label"${f('label')}>${esc(lab)}</div>` : ''}</div>`;
      },
      css(n, c) { c.add(c.sel + ' .wgb-counter-num', [c.B('numColor') ? `color:${cssVal(c.B('numColor'))}` : '', c.V('numSize') ? `font-size:${cssVal(c.V('numSize'))}` : '']); }
    },
    iconlist: {
      label: 'Icon List', icon: 'list', cat: 'Content',
      fresh: { items: [{ icon: 'checkCircle', text: '', url: '' }, { icon: 'checkCircle', text: '', url: '' }, { icon: 'checkCircle', text: '', url: '' }] },
      def: { items: [{ icon: 'checkCircle', text: 'Fully insured and guaranteed', url: '' }, { icon: 'checkCircle', text: 'Free, no-obligation quotes', url: '' }, { icon: 'checkCircle', text: 'Tidy, on time, every time', url: '' }], ilayout: 'stack', idivider: false, iconColor: '', iconSize: '20px', igap: '12px' },
      content: [
        { k: 'items', t: 'repeater', l: 'Items', title: 'text', addLabel: 'Add an item', add: { icon: 'checkCircle', text: '', url: '' }, sub: [
          { k: 'icon', t: 'icon', l: 'Icon' },
          { k: 'text', t: 'text', l: 'Text' },
          { k: 'url', t: 'text', l: 'Link (optional)', ph: 'https://' }
        ] },
        { k: 'ilayout', t: 'choice', l: 'Layout', o: [['stack', 'One per line'], ['inline', 'Side by side']], r: 1, css: 1 },
        { k: 'idivider', t: 'toggle', l: 'Lines between items', css: 1, show: n => val(n, 'ilayout') !== 'inline' }
      ],
      style: [{ title: 'List', css: 1, fields: [
        { k: 'iconColor', t: 'color', l: 'Icon colour' },
        { k: 'iconSize', t: 'unit', l: 'Icon size', u: ['px', 'em'], min: 10, max: 64 },
        { k: 'igap', t: 'unit', l: 'Space between items', r: 1, u: ['px', 'rem'], min: 0, max: 60 },
        { k: 'dividerColor', t: 'color', l: 'Line colour', show: n => !!val(n, 'idivider') }
      ] }],
      render(n, v, f, E) {
        const items = v('items') || [];
        return `<ul class="wgb-iconlist${v('idivider') ? ' has-lines' : ''}">${items.filter(it => E || it.text).map((it, i) => {
          const u = safeUrl(it.url || ''), ic = it.icon ? `<span class="wgb-il-ic">${cicon(it.icon)}</span>` : '';
          const t = `<span class="wgb-il-t"${f('items.' + i + '.text')}>${esc(it.text || '')}</span>`;
          return `<li>${u ? `<a href="${esc(u)}">${ic}${t}</a>` : ic + t}</li>`;
        }).join('')}</ul>`;
      },
      css(n, c) {
        const lay = c.V('ilayout');
        if (lay) c.add(c.sel + ' .wgb-iconlist', [lay === 'inline' ? 'flex-direction:row;flex-wrap:wrap;column-gap:28px' : 'flex-direction:column']);
        if (c.V('igap')) c.add(c.sel + ' .wgb-iconlist', [`row-gap:${cssVal(c.V('igap'))}`]);
        if (c.dev !== 'desktop') return;
        c.add(c.sel + ' .wgb-il-ic', [c.B('iconColor') ? `color:${cssVal(c.B('iconColor'))}` : '', c.B('iconSize') ? `--wgb-il-size:${cssVal(c.B('iconSize'))}` : '']);
        if (c.B('dividerColor')) c.add(c.sel + ' .wgb-iconlist.has-lines > li', [`border-color:${cssVal(c.B('dividerColor'))}`]);
      }
    },
    social: {
      label: 'Social Icons', icon: 'share', cat: 'Content', noTypo: 1,
      fresh: { items: [{ net: 'facebook', url: '' }, { net: 'instagram', url: '' }, { net: 'whatsapp', url: '' }] },
      def: { items: [{ net: 'facebook', url: 'https://facebook.com/' }, { net: 'instagram', url: 'https://instagram.com/' }, { net: 'whatsapp', url: 'https://wa.me/' }], sshape: 'circle', scolors: 'brand', ssize: '42px', sgap: '10px', salign: 'left', newtab: true },
      content: [
        { k: 'items', t: 'repeater', l: 'Profiles', title: it => (SOCIAL[it.net] || ['Link'])[0], addLabel: 'Add a profile', add: { net: 'linkedin', url: '' }, sub: [
          { k: 'net', t: 'select', l: 'Network', o: Object.keys(SOCIAL).map(k => [k, SOCIAL[k][0]]) },
          { k: 'url', t: 'text', l: 'Link', ph: 'https://, mailto: or tel:' }
        ] },
        { k: 'sshape', t: 'choice', l: 'Shape', o: [['circle', 'Circle'], ['rounded', 'Rounded'], ['square', 'Square'], ['plain', 'Icon only']] },
        { k: 'scolors', t: 'choice', l: 'Colours', o: [['brand', 'Brand'], ['custom', 'My colours']] },
        { k: 'salign', t: 'choice', l: 'Alignment', r: 1, o: ALIGN3, css: 1 },
        { k: 'newtab', t: 'toggle', l: 'Open in a new tab' }
      ],
      style: [{ title: 'Icons', css: 1, fields: [
        { k: 'ssize', t: 'unit', l: 'Size', r: 1, u: ['px'], min: 24, max: 96 },
        { k: 'sgap', t: 'unit', l: 'Gap', u: ['px'], min: 0, max: 40 },
        { k: 'sbg', t: 'color', l: 'Background', show: n => val(n, 'scolors') === 'custom' },
        { k: 'sfg', t: 'color', l: 'Icon colour', show: n => val(n, 'scolors') === 'custom' },
        { k: 'shover', t: 'color', l: 'Hover background', show: n => val(n, 'scolors') === 'custom' }
      ] }],
      render(n, v, f, E) {
        const items = (v('items') || []).filter(it => SOCIAL[it.net] && (E || it.url));
        const nt = v('newtab');
        return `<div class="wgb-social is-${esc(v('sshape') || 'circle')}${v('scolors') === 'custom' ? ' is-custom' : ''}">${items.map(it => {
          const s = SOCIAL[it.net], u = safeUrl(it.url || '#');
          const ext = nt && /^https?:/i.test(u);
          return `<a class="wgb-so wgb-so-${esc(it.net)}" href="${esc(u)}" style="--so:${s[1]}" aria-label="${esc(s[0])}"${ext ? ' target="_blank" rel="noopener"' : ''}>${cicon(s[2])}</a>`;
        }).join('')}</div>`;
      },
      css(n, c) {
        if (c.V('ssize')) c.add(c.sel + ' .wgb-social', [`--so-size:${cssVal(c.V('ssize'))}`]);
        const al = c.V('salign'); if (al) c.add(c.sel + ' .wgb-social', [`justify-content:${{ left: 'flex-start', center: 'center', right: 'flex-end' }[al]}`]);
        if (c.dev !== 'desktop') return;
        if (c.B('sgap')) c.add(c.sel + ' .wgb-social', [`gap:${cssVal(c.B('sgap'))}`]);
        if (c.B('sbg')) c.add(c.sel + ' .wgb-social.is-custom .wgb-so', [`--so:${cssVal(c.B('sbg'))}`]);
        if (c.B('sfg')) c.add(c.sel + ' .wgb-social.is-custom .wgb-so', [`--so-on:${cssVal(c.B('sfg'))}`]);
        if (c.B('shover')) c.add(c.sel + ' .wgb-social.is-custom .wgb-so:hover', [`--so:${cssVal(c.B('shover'))}`]);
      }
    },
    stars: {
      label: 'Star Rating', icon: 'star', cat: 'Content',
      fresh: { rating: '5', label: '' },
      def: { rating: '4.9', outof: '5', label: '4.9 from 127 reviews', starSize: '22px', starColor: '#f5a623', salign: 'left' },
      content: [
        { k: 'rating', t: 'text', l: 'Rating', ph: 'e.g. 4.5' },
        { k: 'outof', t: 'choice', l: 'Out of', o: [['5', '5'], ['10', '10']] },
        { k: 'label', t: 'text', l: 'Text beside the stars', ph: 'e.g. 4.9 from 127 reviews' },
        { k: 'salign', t: 'choice', l: 'Alignment', r: 1, o: ALIGN3, css: 1 }
      ],
      style: [{ title: 'Stars', css: 1, fields: [
        { k: 'starColor', t: 'color', l: 'Star colour' },
        { k: 'starEmpty', t: 'color', l: 'Empty star colour' },
        { k: 'starSize', t: 'unit', l: 'Star size', r: 1, u: ['px'], min: 10, max: 64 }
      ] }],
      render(n, v, f) {
        const max = parseInt(v('outof'), 10) === 10 ? 10 : 5;
        const r = Math.max(0, Math.min(max, parseFloat(String(v('rating')).replace(',', '.')) || 0));
        const pct = Math.round(r / max * 1000) / 10;
        const row = '★'.repeat(max);
        return `<div class="wgb-stars"><span class="wgb-stars-row" role="img" aria-label="${esc(`Rated ${r} out of ${max}`)}"><span class="wgb-stars-bg" aria-hidden="true">${row}</span><span class="wgb-stars-fg" aria-hidden="true" style="width:${pct}%">${row}</span></span>${v('label') ? `<span class="wgb-stars-l"${f('label')}>${esc(v('label'))}</span>` : ''}</div>`;
      },
      css(n, c) {
        if (c.V('starSize')) c.add(c.sel + ' .wgb-stars-row', [`font-size:${cssVal(c.V('starSize'))}`]);
        const al = c.V('salign'); if (al) c.add(c.sel + ' .wgb-stars', [`justify-content:${{ left: 'flex-start', center: 'center', right: 'flex-end' }[al]}`]);
        if (c.dev !== 'desktop') return;
        if (c.B('starColor')) c.add(c.sel + ' .wgb-stars-fg', [`color:${cssVal(c.B('starColor'))}`]);
        if (c.B('starEmpty')) c.add(c.sel + ' .wgb-stars-bg', [`color:${cssVal(c.B('starEmpty'))}`]);
      }
    },
    alert: {
      label: 'Alert Box', icon: 'bell', cat: 'Content',
      fresh: { title: '', text: '' },
      def: { atype: 'info', title: 'Good to know', text: 'We’re booked up until the end of the month, but we can still come and quote.', aicon: true, close: false },
      content: [
        { k: 'atype', t: 'choice', l: 'Type', o: [['info', 'Info'], ['success', 'Success'], ['warning', 'Warning'], ['danger', 'Urgent']] },
        { k: 'title', t: 'text', l: 'Title' },
        { k: 'text', t: 'textarea', l: 'Message' },
        { k: 'aicon', t: 'toggle', l: 'Show icon' },
        { k: 'close', t: 'toggle', l: 'Visitors can close it' }
      ],
      style: [{ title: 'Box', css: 1, fields: [
        { k: 'abg', t: 'color', l: 'Background' },
        { k: 'aborder', t: 'color', l: 'Accent colour' }
      ] }],
      render(n, v, f) {
        const t = v('atype') || 'info', ic = { info: 'info', success: 'checkCircle', warning: 'alert', danger: 'xCircle' }[t] || 'info';
        return `<div class="wgb-alert is-${esc(t)}" role="${t === 'danger' || t === 'warning' ? 'alert' : 'status'}">${v('aicon') ? `<span class="wgb-alert-ic">${cicon(ic)}</span>` : ''}<div class="wgb-alert-b">${v('title') ? `<p class="wgb-alert-t"${f('title')}>${esc(v('title'))}</p>` : ''}${v('text') ? `<p class="wgb-alert-m"${f('text')}>${esc(v('text'))}</p>` : ''}</div>${v('close') ? '<button type="button" class="wgb-alert-x" aria-label="Close">×</button>' : ''}</div>`;
      },
      css(n, c) {
        if (c.dev !== 'desktop') return;
        if (c.B('abg')) c.add(c.sel + ' .wgb-alert', [`background:${cssVal(c.B('abg'))}`]);
        if (c.B('aborder')) c.add(c.sel + ' .wgb-alert', [`--al:${cssVal(c.B('aborder'))}`]);
      }
    },
    map: {
      label: 'Map', icon: 'map', cat: 'Media', noTypo: 1,
      fresh: { address: '' },
      def: { address: 'Leeds, UK', zoom: '13', mheight: '380px', mheight_mobile: '300px', consent: true, mgrey: false, mradius: '14px' },
      content: [
        { k: 'address', t: 'text', l: 'Address or place', ph: 'e.g. 12 High Street, Leeds LS1 4AP' },
        { k: 'zoom', t: 'unit', l: 'Zoom', u: [''], min: 3, max: 20 },
        { k: 'consent', t: 'toggle', l: 'Load the map only when clicked', help: 'Recommended in the UK and EU: no map data or cookies load until the visitor chooses to see the map.' },
        { k: 'mgrey', t: 'toggle', l: 'Black and white', css: 1 }
      ],
      style: [{ title: 'Map', css: 1, fields: [
        { k: 'mheight', t: 'unit', l: 'Height', r: 1, u: ['px', 'vh'], min: 160, max: 900 },
        { k: 'mradius', t: 'unit', l: 'Corner radius', u: ['px'], min: 0, max: 40 }
      ] }],
      render(n, v, f, E) {
        const a = String(v('address') || '').trim();
        if (!a) return E ? `<div class="wgbx wgbx-ph">${svg('map', 28)}<span>Type an address in the settings</span></div>` : '';
        const z = Math.max(3, Math.min(20, parseInt(v('zoom'), 10) || 13));
        const src = 'https://www.google.com/maps?q=' + encodeURIComponent(a) + '&z=' + z + '&output=embed';
        const label = 'Map of ' + a;
        if (E || v('consent')) {
          return `<div class="wgb-map is-pending" data-wgb-map="${esc(src)}" data-title="${esc(label)}"><div class="wgb-map-ph">${cicon('pin')}<p>${esc(a)}</p><button type="button" class="wgb-map-btn">Show map</button><small>Loads Google Maps</small></div></div>`;
        }
        return `<div class="wgb-map"><iframe src="${esc(src)}" title="${esc(label)}" loading="lazy" allowfullscreen></iframe></div>`;
      },
      css(n, c) {
        if (c.V('mheight')) c.add(c.sel + ' .wgb-map', [`height:${cssVal(c.V('mheight'))}`]);
        if (c.dev !== 'desktop') return;
        if (c.B('mradius')) c.add(c.sel + ' .wgb-map', [`border-radius:${cssVal(c.B('mradius'))}`]);
        if (c.B('mgrey')) c.add(c.sel + ' .wgb-map iframe', ['filter:grayscale(1)']);
      }
    },
    subrow: {
      label: 'Subrow', icon: 'columns', cat: 'Layout', noTypo: 1,
      def: { gap: '24px', stack: 'mobile', reverse: false },
      content: [
        { k: '_layout', t: 'layout', l: 'Columns' },
        { k: 'gap', t: 'unit', l: 'Column gap', r: 1, u: ['px', 'rem', '%'], min: 0, max: 120, css: 1 },
        { k: 'colsAlign', t: 'choice', l: 'Columns', r: 1, o: [['stretch', 'Equal height'], ['flex-start', 'Top'], ['center', 'Middle'], ['flex-end', 'Bottom']], css: 1 },
        { k: 'stack', t: 'select', l: 'Stack columns on', o: STACK_O, css: 1 },
        { k: 'gridT', t: 'select', l: 'Columns per line on tablets', o: GRID_O, css: 1 },
        { k: 'gridM', t: 'select', l: 'Columns per line on phones', o: GRID_O, css: 1 },
        { k: 'reverse', t: 'toggle', l: 'Reverse order when stacked', css: 1 }
      ],
      render: (n, v, f, E) => `<div class="wgb-row-inner">${(n.cols || []).map(c => renderCol(c, E)).join('')}</div>`
    },
    html: {
      label: 'HTML / Code', icon: 'code', cat: 'Layout', noTypo: 1,
      def: { code: '<div style="padding:28px;border:2px dashed #9ccaf3;border-radius:14px;text-align:center">Your own HTML goes here</div>' },
      fresh: { code: '' },
      content: [{ k: 'code', t: 'htmlv', l: 'Words, links and pictures', help: 'Change anything here, or click it on the page. Shortcodes work too, on the published page.' }],
      // While editing, the code is shown as the real thing and can be changed right on the page.
      render: (n, v, f, E) => {
        const c = String(v('code') || '');
        if (!c) return E ? `<div class="wgbx wgbx-ph">${svg('code', 24)}<span>Add your HTML in the settings</span></div>` : '';
        return E ? `<div class="wgb-html-live"${f('code', true)}>${c}</div>` : c;
      }
    }
  };
  const CATS = ['Basic', 'Media', 'Content', 'Layout'];

  // Modules Webgrade Pro adds. Shown as locked tiles in the free version, never as pop-ups.
  const PRO_TEASERS = [
    { type: 'beforeafter', label: 'Before & After', icon: 'columns' },
    { type: 'tabs', label: 'Tabs', icon: 'columns' },
    { type: 'pricing', label: 'Pricing Table', icon: 'chart' },
    { type: 'countdown', label: 'Countdown', icon: 'clock' },
    { type: 'slider', label: 'Slider & Carousel', icon: 'sliders' },
    { type: 'contactform', label: 'Contact Form', icon: 'mail' },
    { type: 'hotspots', label: 'Image Hotspots', icon: 'crosshair' },
    { type: 'progress', label: 'Progress Bars', icon: 'bars' },
    { type: 'animheading', label: 'Animated Heading', icon: 'type' },
    { type: 'flipbox', label: 'Flip Box', icon: 'flip' }
  ];
  const proLink = src => CFG.proUrl + (CFG.proUrl.indexOf('?') > -1 ? '&' : '?') + 'utm_source=plugin&utm_medium=' + encodeURIComponent(src) + '&utm_campaign=free';

  /*
   * Extension API. Add-ons (Webgrade Pro, or your own) call these before the editor boots:
   *   WebgradeBuilder.registerModule('tabs', { label, icon, cat, def, content, style, render(n, v, f, E), css(n, c), hidden })
   *   (hidden: true keeps a module working on existing pages but leaves it out of the Modules panel.)
   *   WebgradeBuilder.registerBlock('pricing', { name, rows: () => [...] })
   */
  window.WebgradeBuilder = {
    version: '1.4.6',
    registerModule(type, def) {
      if (!type || !def || typeof def.render !== 'function') return false;
      MOD[type] = Object.assign({ label: type, icon: 'box', cat: 'Pro', def: {}, content: [] }, def);
      if (!CATS.includes(MOD[type].cat)) CATS.push(MOD[type].cat);
      return true;
    },
    registerBlock(key, def) { if (key && def && typeof def.rows === 'function') { BLOCKS[key] = def; return true; } return false; },
    registerIcon(name, paths, pickable = true, keep = false) { if (!/^[a-z][\w-]*$/i.test(name || '') || typeof paths !== 'string') return false; P[name] = paths; if (keep) KEEP_ICONS[name] = paths; if (pickable && !CICONS.includes(name)) CICONS.push(name); return true; },
    // Headless rendering, for themes and importers: returns the same HTML and CSS a save would store.
    render(rows) { const r = normalize(clone(Array.isArray(rows) ? rows : [])); return { data: { v: 1, rows: r, icons: keptIcons(r) }, html: renderRows(r, false), css: buildCss(r, false) }; },
    icons: P,
    utils: { esc: s => esc(s), safeUrl: u => safeUrl(u), cssVal: v => cssVal(v), svg: (n, z) => svg(n, z), icon: n => cicon(n), val: (n, k) => val(n, k), img: f => IMG(f), uid: () => uid() }
  };

  // Data model
  // Icons brought in with a layout (for example from the old builder) are saved with it, so they keep drawing.
  const KEEP_ICONS = {};
  // The full icon library (Font Awesome Free 6, CC BY 4.0), loaded only when someone opens it.
  // Library icons are named fas-*, far-* and fab-*; the ones a page uses are saved with the page.
  const isFaName = n => /^fa[srb]-[a-z0-9-]+$/.test(n || '');
  let FA_LIB = null, faLoading = null;
  const loadFa = () => FA_LIB ? Promise.resolve(FA_LIB) : (faLoading = faLoading || fetch((CFG.assetsUrl || '') + 'icons/fa.json', { credentials: 'same-origin' }).then(r => { if (!r.ok) throw new Error('icons'); return r.json(); }).then(j => (FA_LIB = j)).catch(e => { faLoading = null; throw e; }));
  const faCount = lib => Object.keys(lib.s).length + Object.keys(lib.r).length + Object.keys(lib.b).length;
  const faMarkup = (lib, n) => {
    const st = n.slice(2, 3), key = n.slice(4), set = lib[st];
    const v = set && set[key]; if (!v) return '';
    const wd = Array.isArray(v) ? v[0] : 512, d = Array.isArray(v) ? v[1] : v, vw = Math.round(2400 * wd / 512) / 100;
    // Sized by height like a font icon, so wide glyphs keep their full height.
    return `<svg viewBox="0 0 ${wd} 512" width="${vw}" height="24" x="${Math.round((24 - vw) * 50) / 100}" y="0"><path fill="currentColor" stroke="none" d="${d}"/></svg>`;
  };
  const faRegister = (lib, n, keep) => { if (!P[n] || keep) { const m = faMarkup(lib, n); if (m) WebgradeBuilder.registerIcon(n, m, false, !!keep); } };
  function faSearch(lib, term, max) {
    const out = [];
    const push = (st, k) => { const n = 'fa' + st + '-' + k; if (!out.includes(n)) out.push(n); };
    if (!term) { ['phone', 'envelope', 'location-dot', 'clock', 'star', 'check', 'circle-check', 'house', 'wrench', 'hammer', 'screwdriver-wrench', 'truck', 'shield-halved', 'thumbs-up', 'award', 'gears', 'rocket', 'chart-line', 'magnifying-glass', 'globe', 'users', 'handshake', 'lightbulb', 'calendar-days', 'credit-card', 'cart-shopping', 'leaf', 'paintbrush', 'bolt', 'fire', 'droplet', 'key'].forEach(k => lib.s[k] && push('s', k)); ['facebook', 'instagram', 'linkedin', 'x-twitter', 'youtube', 'tiktok', 'google', 'whatsapp'].forEach(k => lib.b[k] && push('b', k)); return out.slice(0, max); }
    const words = term.split(/\s+/).filter(Boolean);
    const hit = k => words.every(w => k.includes(w) || (lib.t[k] || '').includes(w));
    const alias = lib.al[term.replace(/\s+/g, '-')];
    if (alias) { if (lib.s[alias]) push('s', alias); if (lib.b[alias]) push('b', alias); }
    [['s', lib.s], ['b', lib.b], ['r', lib.r]].forEach(([st, set]) => { Object.keys(set).forEach(k => { if (out.length < max && words.every(w => k.includes(w))) push(st, k); }); });
    [['s', lib.s], ['b', lib.b], ['r', lib.r]].forEach(([st, set]) => { Object.keys(set).forEach(k => { if (out.length < max && hit(k)) push(st, k); }); });
    return out.slice(0, max);
  }
  const keptIcons = rows => { const j = JSON.stringify(rows), o = {}; Object.keys(KEEP_ICONS).forEach(k => { if (j.indexOf('"' + k + '"') > -1) o[k] = KEEP_ICONS[k]; }); return o; };
  const state = { rows: [], sel: null, device: 'desktop', view: 'add', lastView: 'add', tab: 'content', preview: false, groups: {}, q: '', saving: false, layout: CFG.layout || 'theme', repOpen: {}, pageOpts: Object.fromEntries((Array.isArray(CFG.pageOptions) ? CFG.pageOptions : []).map(o => [o.key, String(o.value || '')])) };

  function defs(n) {
    if (n.k === 'row') return ROW_DEF;
    if (n.k === 'col') return COL_DEF;
    const d = MOD[n.t];
    return d ? Object.assign({}, MOD_COMMON_DEF, d.def) : MOD_COMMON_DEF;
  }
  function val(n, k) {
    const v = n.s ? n.s[k] : undefined;
    if (n.nd && n.s && Object.prototype.hasOwnProperty.call(n.s, k) && !isBox(v)) return v; // New modules: an emptied field stays empty.
    if (!isEmpty(v) && !(isBox(v) && boxEmpty(v))) return v;
    // Modules added from 1.2.2 start without sample text ("fresh" values); older ones keep their original defaults.
    if (n.nd && MOD[n.t] && MOD[n.t].fresh && Object.prototype.hasOwnProperty.call(MOD[n.t].fresh, k)) return MOD[n.t].fresh[k];
    return defs(n)[k];
  }
  const kids = n => n.k === 'row' ? n.cols : n.k === 'col' ? n.mods : (n.cols || null);
  function walk(list, fn, parent = null) {
    list.forEach((n, i) => { fn(n, list, i, parent); const k = kids(n); if (k) walk(k, fn, n); });
  }
  function find(id, rows = state.rows) {
    let r = null;
    if (!id) return null;
    walk(rows, (n, list, index, parent) => { if (!r && n.id === id) r = { node: n, list, index, parent }; });
    return r;
  }
  function pathTo(id) {
    const path = [];
    (function rec(list) {
      for (const n of list) { path.push(n); if (n.id === id) return true; const k = kids(n); if (k && rec(k)) return true; path.pop(); }
      return false;
    })(state.rows);
    return path;
  }
  const asObj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  function reId(n) {
    n.id = uid(); n.s = asObj(n.s);
    if (n.k === 'col') n.mods = n.mods || [];
    if (n.k === 'row' || (n.k === 'mod' && n.t === 'subrow')) n.cols = n.cols || [newCol(100)];
    const k = kids(n); if (k) k.forEach(reId);
    return n;
  }
  function normalize(rows) {
    walk(rows, n => {
      if (!n.id) n.id = uid();
      n.s = asObj(n.s);
      if (n.k === 'col') { n.mods = Array.isArray(n.mods) ? n.mods : []; n.w = +n.w || 100; }
      if (n.k === 'row' && (!Array.isArray(n.cols) || !n.cols.length)) n.cols = [newCol(100)];
      if (n.k === 'mod') cleanTrapped(n.s);
    });
    return rows;
  }
  // Older versions could let a browser drag drop a copy of the page into a text box. Take any such copy out on load.
  function cleanTrapped(o) {
    if (!o || typeof o !== 'object') return;
    Object.keys(o).forEach(k => {
      const v = o[k];
      if (typeof v === 'string') {
        if (v.indexOf('data-fid=') === -1 && v.indexOf('wgb-row') === -1) return;
        const d = document.createElement('div'); d.innerHTML = v;
        d.querySelectorAll('[data-fid], .wgb-row, .wgb-col, .wgb-m').forEach(x => x.remove());
        o[k] = d.innerHTML;
      } else if (v && typeof v === 'object') cleanTrapped(v);
    });
  }
  const newCol = (w = 100) => ({ id: uid(), k: 'col', w, s: {}, mods: [] });
  const newRow = (ws = [100]) => ({ id: uid(), k: 'row', s: {}, cols: ws.map(w => newCol(w)) });
  function newMod(t) {
    const m = { id: uid(), k: 'mod', t, s: {} };
    if (MOD[t] && MOD[t].fresh) m.nd = 1;
    if (t === 'subrow') m.cols = [newCol(50), newCol(50)];
    return m;
  }
  const nodeName = n => n.k === 'row' ? 'Row' : n.k === 'col' ? 'Column' : (MOD[n.t] ? MOD[n.t].label : n.t);
  const nodeIcon = n => n.k === 'row' ? 'page' : n.k === 'col' ? 'columns' : (MOD[n.t] ? MOD[n.t].icon : 'box');
  function snippet(n) {
    if (n.k !== 'mod') return '';
    let s = '';
    if (n.t === 'button') s = (val(n, 'items') || []).map(i => i.text).join(' · ');
    else if (n.t === 'accordion') s = (val(n, 'items') || []).length + ' items';
    else if (n.t === 'counter') s = (val(n, 'prefix') || '') + val(n, 'to') + (val(n, 'suffix') || '') + ' ' + (val(n, 'label') || '');
    else s = val(n, 'title') || val(n, 'text') || val(n, 'html') || val(n, 'caption') || '';
    return String(s).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40);
  }
  function setPath(n, path, v) {
    const parts = path.split('.');
    const k = parts[0];
    if (parts.length === 1) { n.s[k] = v; return; }
    if (!Array.isArray(n.s[k])) n.s[k] = clone(val(n, k) || []);
    let o = n.s[k];
    for (let i = 1; i < parts.length - 1; i++) o = o[parts[i]];
    o[parts[parts.length - 1]] = v;
  }
  function setLayout(owner, ws) {
    const cols = owner.cols;
    if (ws.length < cols.length) {
      const keep = cols.slice(0, ws.length);
      cols.slice(ws.length).forEach(c => keep[keep.length - 1].mods.push(...c.mods));
      owner.cols = keep;
    }
    while (owner.cols.length < ws.length) owner.cols.push(newCol());
    owner.cols.forEach((c, i) => { c.w = ws[i]; });
  }
  function rescale(owner) {
    const sum = owner.cols.reduce((a, c) => a + (+c.w || 0), 0) || 1;
    owner.cols.forEach(c => { c.w = round2((+c.w || 0) * 100 / sum); });
  }

  // Rendering (HTML)
  function attrsFor(n, cls, E) {
    const extra = String(val(n, 'cssClass') || '').replace(/[^\w\- ]/g, '').trim();
    let a = ` class="${cls} wgbe-${n.id}${extra ? ' ' + esc(extra) : ''}"`;
    const id = String(val(n, 'cssId') || '').replace(/[^\w\-]/g, '');
    if (id) a += ` id="${esc(id)}"`;
    const an = val(n, 'anim');
    if (an && an !== 'none') {
      a += ` data-wgb-anim="${esc(an)}"`;
      const dl = parseInt(val(n, 'animDelay'), 10);
      if (dl) a += ` data-wgb-delay="${dl}"`;
    }
    if (E) a += ` data-fid="${n.id}"`;
    return a;
  }
  function renderRows(rows, E) { return rows.map(r => renderRow(r, E)).join(''); }
  function renderRow(r, E) {
    const tag = ['section', 'div', 'header', 'footer', 'article', 'aside', 'nav'].includes(val(r, 'tag')) ? val(r, 'tag') : 'section';
    return `<${tag}${attrsFor(r, 'wgb-row', E)}><div class="wgb-row-inner">${r.cols.map(c => renderCol(c, E)).join('')}</div></${tag}>`;
  }
  function renderCol(c, E) { return `<div${attrsFor(c, 'wgb-col', E)}>${c.mods.map(m => renderMod(m, E)).join('')}</div>`; }
  // The hint shown in an empty text spot while editing: the field's own name ("Heading text", "Title"…).
  function phFor(d, k) {
    const parts = String(k).split('.');
    const all = (d.content || []).concat(...(d.style || []).map(g => g.fields || []));
    const top = all.find(x => x.k === parts[0]);
    if (!top) return 'Type here';
    if (parts.length === 3 && top.sub) { const sf = top.sub.find(x => x.k === parts[2]); return sf ? sf.l.replace(/\s*\(.*\)$/, '') : 'Type here'; }
    return top.l || 'Type here';
  }
  function renderMod(m, E) {
    const d = MOD[m.t];
    if (!d) return E ? `<div class="wgb-m wgbe-${m.id}" data-fid="${m.id}"><div class="wgbx wgbx-ph">Unknown module “${esc(m.t)}”</div></div>` : '';
    const v = k => val(m, k);
    const f = (k, rich) => E ? ` data-fb="${k}" data-ph="${esc(phFor(d, k))}"${rich ? ' data-fb-rich="1" contenteditable="true"' : ' contenteditable="plaintext-only"'}` : '';
    return `<div${attrsFor(m, 'wgb-m wgb-m-' + m.t, E)}>${d.render(m, v, f, E)}</div>`;
  }

  // Rendering (CSS). Desktop first; tablet ≤1024px, mobile ≤767px
  const prop = (p, v) => isEmpty(v) || v === false ? '' : `${p}:${cssVal(v)}`;
  function boxDecl(p, b) {
    if (!b || typeof b !== 'object') return [];
    const u = b.u || 'px';
    return [['t', 'top'], ['r', 'right'], ['b', 'bottom'], ['l', 'left']].filter(([s]) => !isEmpty(b[s])).map(([s, side]) => `${p}-${side}:${cssVal(b[s])}${/^-?[\d.]+$/.test(String(b[s])) && +b[s] !== 0 ? u : ''}`);
  }
  function nodeCss(n, out) {
    const sel = '.wgbe-' + n.id;
    const isMod = n.k === 'mod';
    const mdef = isMod ? MOD[n.t] : null;
    if (isMod && !mdef) return;
    DEVS.forEach(dev => {
      const R = out[dev];
      const V = k => val(n, dev === 'desktop' ? k : k + '_' + dev);
      const B = k => dev === 'desktop' ? val(n, k) : undefined;
      const add = (s, decls) => { const d = [].concat(decls).flat().filter(Boolean).join(';'); if (d) R.push({ sel: [].concat(s), decl: d }); };
      const c = { sel, dev, V, B, add };

      // Typography
      const inner = isMod ? (mdef.typo === 'wrap' ? [sel] : [sel + ' .wgb-t']) : [sel];
      add(isMod ? inner : [sel, sel + ' .wgb-t'], [prop('color', B('color'))]);
      add(inner, [prop('font-family', B('fontFamily')), prop('font-size', V('fontSize')), prop('font-weight', B('fontWeight')), prop('line-height', V('lineHeight')), prop('letter-spacing', B('letterSpacing')), prop('text-transform', B('textTransform'))]);
      add(isMod && mdef.typo !== 'wrap' ? [sel, sel + ' .wgb-t'] : [sel], [prop('text-align', V('textAlign'))]);
      if (dev === 'desktop') { // Links in the text (not buttons)
        const ln = sel + ' a:not(.wgb-btn):not(.wgt-btn)', lc = B('linkColor'), lh = B('linkHover'), ld = B('linkDecor');
        add(ln, [prop('color', lc), ld === 'underline' ? 'text-decoration:underline' : '', ld === 'hover' || ld === 'none' ? 'text-decoration:none' : '', lc || lh ? 'transition:color .15s' : '']);
        add([ln + ':hover', ln + ':focus-visible'], [prop('color', lh), ld === 'hover' ? 'text-decoration:underline' : '']);
      }

      // Background, border, shadow (desktop only)
      if (dev === 'desktop') {
        const bt = val(n, 'bgType');
        const bg = [];
        if (bt === 'color') bg.push(prop('background-color', val(n, 'bgColor')));
        if (bt === 'gradient') bg.push(`background-image:linear-gradient(${cssVal(val(n, 'gradAngle') || '135deg')},${cssVal(val(n, 'gradA') || '#0176d3')},${cssVal(val(n, 'gradB') || '#004f8f')})`);
        if (bt === 'image') {
          bg.push(prop('background-color', val(n, 'bgColor')));
          if (val(n, 'bgImage')) bg.push(`background-image:${cssUrl(safeUrl(val(n, 'bgImage')))}`, prop('background-size', val(n, 'bgSize')), prop('background-position', val(n, 'bgPos')), 'background-repeat:no-repeat', val(n, 'bgFixed') ? 'background-attachment:fixed' : '');
        }
        add(sel, bg);
        if (!isMod && !isEmpty(val(n, 'overlay'))) {
          add(sel + '::before', ['content:""', 'position:absolute', 'inset:0', 'pointer-events:none', 'border-radius:inherit', 'z-index:0', prop('background', val(n, 'overlay')), prop('opacity', val(n, 'overlayOpacity'))]);
          add(sel + ' > *', ['position:relative', 'z-index:1']);
        }
        const bw = val(n, 'borderWidth');
        add(sel, [bw ? `border:${cssVal(bw)} ${cssVal(val(n, 'borderStyle') || 'solid')} ${cssVal(val(n, 'borderColor') || 'currentColor')}` : '', val(n, 'shadow') && SHADOWS[val(n, 'shadow')] ? `box-shadow:${SHADOWS[val(n, 'shadow')]}` : '', prop('z-index', val(n, 'zIndex'))]);
        if (isMod && !isEmpty(val(n, 'zIndex'))) add(sel, ['position:relative']);
      }
      const rad = V('radius');
      if (rad) add(sel, [`border-radius:${cssVal(rad)}`, isMod ? 'overflow:hidden' : '']);

      // Spacing
      add(sel, [boxDecl('padding', V('padding')), boxDecl('margin', V('margin'))]);

      // Size (modules)
      if (isMod) {
        add(sel, [prop('max-width', V('maxWidth'))]);
        if (dev === 'desktop') {
          const ba = val(n, 'blockAlign');
          if (ba === 'center') add(sel, ['margin-left:auto', 'margin-right:auto']);
          if (ba === 'right') add(sel, ['margin-left:auto']);
        }
      }

      // Rows & subrows
      if (n.k === 'row' || (isMod && n.t === 'subrow')) {
        const inr = sel + ' > .wgb-row-inner';
        if (dev === 'desktop') add(inr, [`grid-template-columns:${(n.cols || []).map(col => val(col, 'fit') ? 'auto' : Math.max(+col.w || 1, 1).toFixed(2) + 'fr').join(' ')}`]);
        add(inr, [prop('gap', V('gap'))]);
        if (n.k === 'row') {
          if (val(n, 'width') === 'full') { if (dev === 'desktop') add(inr, ['max-width:none']); }
          else add(inr, [prop('max-width', V('maxWidth'))]);
          add(sel, [B('fullHeight') ? 'min-height:100vh' : prop('min-height', V('minHeight')), prop('justify-content', B('valign'))]);
          if (B('sticky')) { add(sel, ['position:sticky', 'top:var(--wgb-sticky-top,0px)', 'z-index:50']); add('.wgb-part:has(> ' + sel + ')', ['position:sticky', 'top:var(--wgb-sticky-top,0px)', 'z-index:60']); }
        }
        // Side by side, reversed: every column gets its place from the end.
        if (dev === 'desktop' && val(n, 'reverseD')) (n.cols || []).forEach((col, i) => add(`${inr} > .wgbe-${col.id}`, [`order:${n.cols.length - i}`]));
        // Columns per line on tablets and phones: chosen in the Grid panel, otherwise "Stack columns on".
        const per = gridPerLine(n, dev);
        if (per) {
          const tpl = per === 'same' ? (n.cols || []).map(col => val(col, 'fit') ? 'auto' : Math.max(+col.w || 1, 1).toFixed(2) + 'fr').join(' ') : (+per === 1 ? 'minmax(0,1fr)' : `repeat(${+per},minmax(0,1fr))`);
          add(inr, [`grid-template-columns:${tpl}`]);
          if (+per === 1 && val(n, 'reverse')) (n.cols || []).forEach((col, i) => add(`${inr} > .wgbe-${col.id}`, [`order:${n.cols.length - i}`]));
          else if (+per === 1 && val(n, 'reverseD')) (n.cols || []).forEach(col => add(`${inr} > .wgbe-${col.id}`, ['order:0'])); // Stacked in the normal order.
          else if (dev === 'mobile' && (val(n, 'reverse') || val(n, 'reverseD'))) (n.cols || []).forEach((col, i) => add(`${inr} > .wgbe-${col.id}`, [val(n, 'reverseD') ? `order:${n.cols.length - i}` : 'order:0']));
        }
        // Column alignment: equal height (default), or top, middle or bottom.
        const ca = V('colsAlign');
        if (ca && ca !== 'stretch') add(inr, [`align-items:${ca}`]);
        else if (ca === 'stretch' && dev !== 'desktop') add(inr, ['align-items:stretch']);
      }
      // Columns
      if (n.k === 'col') {
        add(sel, [prop('justify-content', V('valign')), prop('gap', V('mgap')), prop('align-items', V('colAlign'))]);
        const dir = V('cdir');
        if (dir === 'row') add(sel, ['flex-direction:row', 'flex-wrap:wrap', 'align-items:center', 'justify-content:' + (V('rjust') || (dev === 'desktop' ? 'flex-start' : val(n, 'rjust')) || 'flex-start')]);
        else if (dir === 'column') add(sel, ['flex-direction:column', 'flex-wrap:nowrap', 'align-items:' + (V('colAlign') || 'stretch'), 'justify-content:' + (V('valign') || 'flex-start')]);
        else if (dev !== 'desktop' && V('rjust') && val(n, 'cdir') === 'row') add(sel, ['justify-content:' + V('rjust')]);
      }

      // Module specific
      if (mdef && mdef.css) mdef.css(n, c);

      // Visibility & custom CSS
      if (dev === 'desktop') {
        DEVS.forEach(d => { if (val(n, 'hide' + cap(d))) out.only[d].push({ sel: [sel], decl: 'display:none' }); });
        const cc = val(n, 'customCss');
        if (cc) out.raw.push(String(cc).replace(/\bselector\b/g, sel).replace(/<\/?style/gi, ''));
      }
    });
  }
  const ruleText = (r, pre) => (pre ? r.sel.map(s => pre.map(p => p + ' ' + s).join(',')).join(',') : r.sel.join(',')) + '{' + r.decl + '}';
  // How many columns per line a row shows on a device: 'same', a number, or '' (leave as is).
  function gridPerLine(n, dev) {
    if (dev === 'desktop') return '';
    const own = val(n, dev === 'tablet' ? 'gridT' : 'gridM');
    if (own && own !== 'auto') return own;
    const stack = val(n, 'stack');
    if (dev === 'tablet') return stack === 'tablet' ? '1' : '';
    // Phones: stack when asked, or when tablets have their own grid and stacking covers phones.
    return stack === 'mobile' || stack === 'tablet' ? '1' : '';
  }

  function buildCss(rows, editor) {
    const o = { desktop: [], tablet: [], mobile: [], only: { desktop: [], tablet: [], mobile: [] }, raw: [] };
    walk(rows, n => nodeCss(n, o));
    const parts = [o.desktop.map(r => ruleText(r)).join('\n')];
    if (editor) {
      parts.push(o.tablet.map(r => ruleText(r, ['.wgb-dev-tablet', '.wgb-dev-mobile'])).join('\n'));
      parts.push(o.mobile.map(r => ruleText(r, ['.wgb-dev-mobile'])).join('\n'));
      DEVS.forEach(d => o.only[d].forEach(r => parts.push(ruleText({ sel: r.sel, decl: 'opacity:.35;outline:1px dashed #94a3b8;outline-offset:-1px' }, ['.wgb-dev-' + d]))));
    } else {
      if (o.tablet.length) parts.push('@media (max-width:1024px){' + o.tablet.map(r => ruleText(r)).join('') + '}');
      if (o.mobile.length) parts.push('@media (max-width:767px){' + o.mobile.map(r => ruleText(r)).join('') + '}');
      const MQ = { desktop: '(min-width:1025px)', tablet: '(min-width:768px) and (max-width:1024px)', mobile: '(max-width:767px)' };
      DEVS.forEach(d => { if (o.only[d].length) parts.push(`@media ${MQ[d]}{${o.only[d].map(r => ruleText(r)).join('')}}`); });
    }
    parts.push(o.raw.join('\n'));
    return parts.filter(Boolean).join('\n');
  }

  // Pre-designed blocks & templates
  const M = (t, s = {}) => ({ k: 'mod', t, s });
  const C = (w, mods, s = {}) => ({ k: 'col', w, s, mods });
  const SR = (cols, s = {}) => ({ k: 'mod', t: 'subrow', s, cols });
  const R = (cols, s = {}) => ({ k: 'row', s, cols });
  const pad = (t, r, b, l) => ({ t: String(t), r: String(r), b: String(b), l: String(l), u: 'px' });

  const INK = '#3c4043', BLACK = '#000000', PAPER = '#f8f9fa', SAND = '#f1f3f4', ACCENT = '#0176d3', ACCENT_TEXT = '#0161b0', INDIGO = '#004f8f', SLATE = '#5f6368';
  const BLOCKS = {
    hero: { name: 'Hero, split with image', rows: () => [R([
      C(56, [
        M('text', { html: '<p>INDEPENDENT DESIGN STUDIO</p>', color: ACCENT_TEXT, fontSize: '13px', fontWeight: '700', letterSpacing: '2px' }),
        M('heading', { text: 'Websites for businesses that do things properly.', tag: 'h1', color: INK, fontSize: '62px', fontSize_tablet: '48px', fontSize_mobile: '38px', lineHeight: '1.04', fontWeight: '800', letterSpacing: '-2px', anim: 'fade-up' }),
        M('text', { html: '<p>We plan, design and build websites for independent firms across the UK, usually in about six weeks. You get a quick site that’s easy to run and brings in enquiries.</p>', color: SLATE, fontSize: '19px', fontSize_mobile: '17px', lineHeight: '1.65', maxWidth: '560px', anim: 'fade-up', animDelay: '120ms' }),
        M('button', { items: [{ text: 'Book a call', url: '#', style: 'primary' }, { text: 'See our work', url: '#work', style: 'ghost' }], size: 'lg', btnBg: ACCENT, btnColor: '#ffffff', btnHoverBg: '#0161b0', anim: 'fade-up', animDelay: '220ms' })
      ], { valign: 'center', mgap: '22px' }),
      C(44, [M('image', { src: IMG('editor-mock.svg'), alt: 'Preview of a website design', radius: '22px', shadow: 'lg', anim: 'slide-right' })], { valign: 'center' })
    ], { bgType: 'gradient', gradA: '#f8fdff', gradB: '#b2e3fd', gradAngle: '180deg', gap: '64px', gap_tablet: '40px', stack: 'tablet', padding: pad(120, 24, 120, 24), padding_mobile: pad(72, 20, 72, 20) })] },
    features: { name: 'Services, six icon boxes', rows: () => [R([C(100, [
      M('heading', { text: 'What we can help with', fontSize: '42px', fontSize_mobile: '30px', fontWeight: '800', letterSpacing: '-1px', color: INK }),
      M('text', { html: '<p>These are the services we’re asked for most. If you need something else, ask us.</p>', color: SLATE, fontSize: '18px' }),
      M('spacer', { height: '24px', height_mobile: '4px' }),
      SR([
        C(33.33, [M('iconbox', { icon: 'target', title: 'Strategy first', text: 'Before designing anything, we agree who the site is for and what they should be able to find first.', layout: 'left', anim: 'fade-up' }), M('iconbox', { icon: 'search', title: 'Found on Google', text: 'We set up page titles, headings and structure properly, so search engines understand what you offer.', layout: 'left', anim: 'fade-up' })], { mgap: '40px' }),
        C(33.33, [M('iconbox', { icon: 'pencil', title: 'Design that fits', text: 'We start from your brand and the people who buy from you, then design pages that suit them.', layout: 'left', anim: 'fade-up', animDelay: '100ms' }), M('iconbox', { icon: 'layers', title: 'Easy to update', text: 'You can change prices, photos and opening hours yourself without breaking the layout.', layout: 'left', anim: 'fade-up', animDelay: '100ms' })], { mgap: '40px' }),
        C(33.34, [M('iconbox', { icon: 'zap', title: 'Built to be quick', text: 'We keep the code lean and the images compressed, so pages open quickly even on a weak phone signal.', layout: 'left', anim: 'fade-up', animDelay: '200ms' }), M('iconbox', { icon: 'shield', title: 'Looked after', text: 'We handle updates and backups, and you can email the person who built your site if something goes wrong.', layout: 'left', anim: 'fade-up', animDelay: '200ms' })], { mgap: '40px' })
      ], { gap: '44px', gap_mobile: '36px', stack: 'tablet' })
    ])], { cssId: 'services', padding: pad(110, 24, 110, 24) })] },
    split: { name: 'Image and text', rows: () => [R([
      C(50, [M('image', { src: IMG('studio.svg'), alt: 'Studio desk with sketches and a laptop', radius: '22px', anim: 'slide-left' })], { valign: 'center' }),
      C(50, [
        M('text', { html: '<p>HOW WE WORK</p>', color: INDIGO, fontSize: '13px', fontWeight: '700', letterSpacing: '2px' }),
        M('heading', { text: 'A small team you deal with directly', fontSize: '44px', fontSize_mobile: '32px', fontWeight: '800', letterSpacing: '-1px', color: INK }),
        M('text', { html: '<p>You talk to the designer and developer building your site, with no account manager in between.</p><p>Most projects take four to eight weeks from the first call to launch. We agree a fixed price at the start and send you an update every week.</p>', color: SLATE, fontSize: '17px', lineHeight: '1.7' }),
        M('button', { items: [{ text: 'Meet the team', url: '#', style: 'outline' }], btnBg: INK })
      ], { valign: 'center' })
    ], { gap: '72px', gap_tablet: '40px', bgType: 'color', bgColor: SAND, padding: pad(110, 24, 110, 24) })] },
    stats: { name: 'Numbers band', rows: () => [R([
      C(25, [M('counter', { to: '120', suffix: '+', label: 'Sites launched', numColor: ACCENT_TEXT })]),
      C(25, [M('counter', { to: '14', suffix: '', label: 'Years in business', numColor: ACCENT_TEXT })]),
      C(25, [M('counter', { to: '4.9', suffix: '/5', label: 'Average client rating', numColor: ACCENT_TEXT })]),
      C(25, [M('counter', { to: '98', suffix: '%', label: 'Clients who come back', numColor: ACCENT_TEXT })])
    ], { bgType: 'color', bgColor: SAND, color: INK, padding: pad(76, 24, 76, 24), stack: 'never', gap_mobile: '12px' })] },
    quote: { name: 'Testimonial', rows: () => [R([C(100, [
      M('text', { html: '<p>“They rebuilt our site in five weeks and enquiries doubled by the end of the quarter. Better still, we can update it ourselves now.”</p>', fontFamily: 'Georgia, "Times New Roman", serif', fontSize: '32px', fontSize_mobile: '23px', lineHeight: '1.4', color: INK, textAlign: 'center', maxWidth: '820px', blockAlign: 'center' }),
      M('divider', { dwidth: '48px', dweight: '3px', dcolor: ACCENT }),
      M('text', { html: '<p><strong>Customer name</strong>, Role at Company</p>', textAlign: 'center', color: SLATE })
    ], { mgap: '26px' })], { bgType: 'color', bgColor: PAPER, padding: pad(110, 24, 110, 24) })] },
    faq: { name: 'FAQ with accordion', rows: () => [R([
      C(38, [
        M('heading', { text: 'Questions people usually ask', fontSize: '38px', fontSize_mobile: '30px', fontWeight: '800', letterSpacing: '-0.5px', color: INK }),
        M('text', { html: '<p>If your question isn’t here, send it to us and we’ll reply.</p>', color: SLATE, fontSize: '17px' })
      ]),
      C(62, [M('accordion', { astyle: 'minimal', accent: ACCENT_TEXT, items: [
        { title: 'How much does a website cost?', content: 'Most of our projects land between £3,000 and £12,000. You get a fixed quote after the first call, so there are no surprises later.' },
        { title: 'How long will it take?', content: 'Four to eight weeks for most sites. Online shops and booking systems can take a little longer.' },
        { title: 'Can I edit the site myself?', content: 'Yes. Everything is set up so you can change text, images and pages without touching any code.' },
        { title: 'Do you offer hosting?', content: 'We do, with daily backups and updates included. You’re free to host somewhere else if you’d rather.' }
      ] })])
    ], { gap: '64px', gap_tablet: '32px', stack: 'tablet', padding: pad(110, 24, 110, 24) })] },
    cta: { name: 'Call to action', rows: () => [R([
      C(64, [
        M('heading', { text: 'Got a project in mind?', color: '#ffffff', fontSize: '46px', fontSize_mobile: '32px', fontWeight: '800', letterSpacing: '-1px' }),
        M('text', { html: '<p>Tell us a little about it. We reply within one working day.</p>', color: 'rgba(255,255,255,.88)', fontSize: '18px' })
      ], { valign: 'center', mgap: '12px' }),
      C(36, [M('button', { items: [{ text: 'Start a conversation', url: '#', style: 'primary' }], textAlign: 'right', textAlign_tablet: 'left', size: 'lg', btnBg: BLACK, btnColor: '#ffffff', btnHoverBg: '#202124' })], { valign: 'center' })
    ], { bgType: 'color', bgColor: ACCENT, padding: pad(84, 24, 84, 24), stack: 'tablet', gap_tablet: '24px' })] },
    header: { name: 'Site header, sticky', rows: () => [R([
      C(30, [M('heading', { text: 'Your Brand', tag: 'p', fontSize: '22px', fontWeight: '800', letterSpacing: '-0.5px', color: INK, link: '/' })], { valign: 'center' }),
      C(70, [M('button', { items: [{ text: 'Work', url: '#', style: 'ghost' }, { text: 'Services', url: '#services', style: 'ghost' }, { text: 'About', url: '#', style: 'ghost' }, { text: 'Get in touch', url: '#', style: 'primary' }], textAlign: 'right', textAlign_mobile: 'left', size: 'sm', btnBg: ACCENT, btnColor: '#ffffff' })], { valign: 'center' })
    ], { tag: 'header', sticky: true, bgType: 'color', bgColor: 'rgba(255,255,255,.94)', padding: pad(14, 24, 14, 24), borderWidth: '', shadow: 'sm', stack: 'mobile', gap_mobile: '8px' })] },
    footer: { name: 'Site footer', rows: () => [R([
      C(40, [M('heading', { text: 'Your Brand', tag: 'p', fontSize: '20px', fontWeight: '800', color: INK }), M('text', { html: '<p>Websites for independent businesses, designed and built in the UK.</p>', color: SLATE })]),
      C(20, [M('text', { html: '<p><strong>Studio</strong></p><p><a href="#">About</a><br><a href="#">Work</a><br><a href="#">Journal</a></p>', color: SLATE })]),
      C(20, [M('text', { html: '<p><strong>Services</strong></p><p><a href="#">Web design</a><br><a href="#">Hosting</a><br><a href="#">Support</a></p>', color: SLATE })]),
      C(20, [M('text', { html: '<p><strong>Legal</strong></p><p><a href="#">Privacy</a><br><a href="#">Terms</a><br><a href="#">Cookies</a></p>', color: SLATE })])
    ], { tag: 'footer', bgType: 'color', bgColor: PAPER, color: INK, borderWidth: '', padding: pad(64, 24, 48, 24), stack: 'tablet' })] }
  };
  const TEMPLATES = {
    landing: { name: 'Landing page', desc: 'Hero, services, image and text, numbers, testimonial, FAQ and a closing call to action.', blocks: ['hero', 'features', 'split', 'stats', 'quote', 'faq', 'cta'] },
    landing_hf: { name: 'Landing page with header and footer', desc: 'The same landing page with a sticky header and a footer. Works best with the Canvas layout.', blocks: ['header', 'hero', 'features', 'split', 'stats', 'faq', 'cta', 'footer'] },
    header: { name: 'Header', desc: 'A sticky site header with your logo and navigation.', blocks: ['header'] },
    footer: { name: 'Footer', desc: 'A four-column footer with your links.', blocks: ['footer'] }
  };
  const blockRows = key => BLOCKS[key].rows().map(reId);
  const templateRows = key => TEMPLATES[key].blocks.flatMap(blockRows);

  // History, dirty state & drafts
  let hist = [], hi = -1, lastKey = '', lastT = 0, savedSnap = '';
  const snap = () => JSON.stringify(state.rows);
  function resetHistory() { hist = [snap()]; hi = 0; updateUndoUi(); }
  function commit(key) {
    const s = snap();
    if (s === hist[hi]) return;
    const now = Date.now();
    if (key && key === lastKey && now - lastT < 900 && hi === hist.length - 1 && hi > 0) hist[hi] = s;
    else { hist = hist.slice(0, hi + 1); hist.push(s); if (hist.length > 151) hist.shift(); hi = hist.length - 1; }
    lastKey = key || ''; lastT = now;
    afterChange();
  }
  function afterChange() { updateUndoUi(); updateSaveUi(); saveDraft(); if (state.view === 'layers') renderPanel(); }
  function restoreFrom(s) {
    state.rows = JSON.parse(s);
    if (state.sel && !find(state.sel)) { state.sel = null; if (state.view === 'settings') state.view = state.lastView; }
    lastKey = '';
    renderCanvas(); renderPanel(); updateUndoUi(); updateSaveUi(); saveDraft();
  }
  function undo() { if (hi > 0) { hi--; restoreFrom(hist[hi]); } }
  function redo() { if (hi < hist.length - 1) { hi++; restoreFrom(hist[hi]); } }
  const isDirty = () => snap() !== savedSnap || state.layout !== (CFG.layout || 'theme');
  const draftKey = 'wgb-draft-' + (DEMO ? 'demo' : CFG.postId);
  const saveDraft = debounce(() => { if (isDirty()) store.set(draftKey, { t: Date.now(), rows: state.rows }); }, 800);

  // App shell
  let root, app, liveCss, blockCss;
  const DEV_ICON = { desktop: 'desktop', tablet: 'tablet', mobile: 'mobile' };

  function mountShell() {
    document.documentElement.classList.add('wgbx-editing');
    app = el(`<div id="wgbx-app" class="wgbx">
      <div id="wgbx-panel">
        <div class="wgbx-head">
          <div class="wgbx-logo"><span class="wgbx-logo-mark">${LOGO}</span><span class="wgbx-logo-t">Webgrade<small>${esc(CFG.isTemplate ? 'Site ' + (CFG.templateType || 'template') : (DEMO ? 'Live demo' : 'Page Builder'))}</small></span></div>
          <div class="wgbx-head-a">
            <button type="button" data-ui="theme" title="Appearance">${svg('sun')}</button>
            <button type="button" data-ui="page" title="Page settings: layout, header and footer">${svg('page')}</button>
            <button type="button" data-ui="menu" title="More">${svg('more')}</button>
            <button type="button" data-ui="exit" title="Exit builder">${svg('logout')}</button>
          </div>
        </div>
        <div class="wgbx-nav">
          <button type="button" data-view="add">${svg('plus', 14)}<span>Modules</span></button>
          <button type="button" data-view="blocks">${svg('layers', 14)}<span>Blocks</span></button>
          <button type="button" data-view="layers">${svg('list', 14)}<span>Navigator</span></button>
        </div>
        <div id="wgbx-body" class="wgbx-body"></div>
        <div class="wgbx-foot">
          <div class="wgbx-devs">${DEVS.map(d => `<button type="button" data-dev="${d}" title="${cap(d)} view">${svg(DEV_ICON[d])}</button>`).join('')}</div>
          <button type="button" data-ui="undo" title="Undo (Ctrl+Z)">${svg('undo')}</button>
          <button type="button" data-ui="redo" title="Redo (Ctrl+Shift+Z)">${svg('redo')}</button>
          <button type="button" data-ui="preview" title="Preview (Ctrl+P)">${svg('eye')}</button>
          <button type="button" data-ui="save" class="wgbx-save" title="Save (Ctrl+S)"><span>Save</span></button>
        </div>
      </div>
      <div id="wgbx-overlay"></div>
      <div id="wgbx-fmt" class="wgbx-fmt"></div>
      <div id="wgbx-toasts"></div>
      <div id="wgbx-unpreview"><div class="wgbx-devs">${DEVS.map(d => `<button type="button" data-dev="${d}" title="${cap(d)}">${svg(DEV_ICON[d])}</button>`).join('')}</div><button type="button" data-ui="preview" class="wgbx-btn pri">${svg('pencil', 14)} Back to editing</button></div>
    </div>`);
    document.body.appendChild(app);

    root = document.getElementById('wgb-root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'wgb-root';
      const host = $('main') || $('#content') || $('.site-content') || document.body;
      host.insertBefore(root, host.firstChild);
    }
    root.classList.add('wgb-layout', 'wgb-dev-desktop');
    liveCss = document.createElement('style'); liveCss.id = 'wgbx-live-css'; document.head.appendChild(liveCss);
    blockCss = document.createElement('style'); blockCss.id = 'wgbx-block-css'; document.head.appendChild(blockCss);
    buildOverlay();
  }

  function renderCanvas() {
    if (state.preview) { root.innerHTML = renderRows(state.rows, false); updateCss(); return; }
    if (!state.rows.length) {
      root.innerHTML = `<div class="wgbx wgbx-empty"><div class="wgbx-empty-in"><div class="wgbx-empty-ic">${svg('layers', 30)}</div><h3>Nothing on this page yet</h3><p>Drag a module in from the panel, add an empty row, or start from one of the templates.</p><div class="wgbx-empty-a"><button type="button" class="wgbx-btn pri" data-empty="tpl">${svg('file', 14)} Use a template</button><button type="button" class="wgbx-btn" data-empty="row">${svg('plus', 14)} Add a row</button></div></div></div>`;
    } else {
      root.innerHTML = renderRows(state.rows, true) + `<div class="wgbx wgbx-addrow"><button type="button" data-addrow="1">${svg('plus', 14)} Add row</button></div>`;
    }
    updateCss();
    requestAnimationFrame(() => { reposition(); if (lastPt) setHover(document.elementFromPoint(lastPt.x, lastPt.y)); });
  }
  function updateCss() { liveCss.textContent = buildCss(state.rows, true); }

  // Overlay: hover outlines, toolbars, selection, column resizers
  let OV = {}, hov = { row: null, col: null, mod: null }, lastPt = null, resizing = false;
  const tb = (act, ic, title) => `<button type="button" data-act="${act}" title="${title}">${svg(ic, 13)}</button>`;
  function buildOverlay() {
    const L = $('#wgbx-overlay');
    L.innerHTML = `
      <div class="wgbx-hl wgbx-hl-row"><div class="wgbx-tb wgbx-tb-row"><span class="wgbx-tb-l">Row</span>${tb('move', 'grip', 'Drag to move')}${tb('layout', 'columns', 'Grid: columns, gutter and alignment')}${tb('edit', 'pencil', 'Row settings')}${tb('dup', 'copy', 'Duplicate')}${tb('more', 'more', 'More row options')}${tb('del', 'trash', 'Delete')}</div></div>
      <div class="wgbx-hl wgbx-hl-col"><div class="wgbx-tb wgbx-tb-col">${tb('edit', 'pencil', 'Column settings')}${tb('dup', 'copy', 'Duplicate column')}${tb('del', 'trash', 'Delete column')}</div></div>
      <div class="wgbx-hl wgbx-hl-mod"><div class="wgbx-tb wgbx-tb-mod"><span class="wgbx-tb-l"></span>${tb('move', 'grip', 'Drag to move')}${tb('layout', 'columns', 'Grid: columns, gutter and alignment')}${tb('edit', 'pencil', 'Settings')}${tb('dup', 'copy', 'Duplicate')}${tb('del', 'trash', 'Delete')}</div></div>
      <div class="wgbx-selbox"><span class="wgbx-sel-l"></span></div>
      <div class="wgbx-resizers"></div>
      <div class="wgbx-sp"></div>
      <div class="wgbx-dropline"></div><div class="wgbx-dropbox"></div>
      <div class="wgbx-rz-tip"></div>`;
    OV = { row: $('.wgbx-hl-row', L), col: $('.wgbx-hl-col', L), mod: $('.wgbx-hl-mod', L), sel: $('.wgbx-selbox', L), rz: $('.wgbx-resizers', L), sp: $('.wgbx-sp', L), line: $('.wgbx-dropline', L), box: $('.wgbx-dropbox', L), tip: $('.wgbx-rz-tip', L) };
    L.addEventListener('click', e => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      const host = b.closest('.wgbx-hl');
      const id = host && host.dataset.id;
      if (!id) return;
      const a = b.dataset.act;
      if (a === 'edit') select(id);
      else if (a === 'dup') duplicate(id);
      else if (a === 'del') del(id);
      else if (a === 'layout') gridPop(b, id);
      else if (a === 'more') rowMenu(b, id);
      else if (a === 'saveblock') saveToLibrary(id);
    });
    L.addEventListener('pointerdown', e => {
      const mv = e.target.closest('[data-act="move"]');
      if (mv) {
        const id = mv.closest('.wgbx-hl').dataset.id;
        const f = find(id);
        if (f) pendDrag(e, { kind: f.node.k === 'row' ? 'row' : 'mod', id, label: nodeName(f.node), icon: nodeIcon(f.node) });
        return;
      }
      const sp = e.target.closest('.wgbx-sp-h');
      if (sp) { startSpacing(e, sp); return; }
      const rz = e.target.closest('.wgbx-resizer');
      if (rz) startResize(e, rz.dataset.owner, +rz.dataset.i);
    });
  }
  function place(box, elx) {
    if (!elx || !elx.isConnected) { box.style.display = 'none'; box.dataset.id = ''; return null; }
    const r = elx.getBoundingClientRect();
    Object.assign(box.style, { display: 'block', top: r.top + 'px', left: r.left + 'px', width: r.width + 'px', height: r.height + 'px' });
    box.classList.toggle('wgbx-top-tight', r.top < 30);
    box.dataset.id = elx.dataset.fid || '';
    return r;
  }
  function setHover(t) {
    if (state.preview || drag || resizing) return;
    const inCanvas = t && root.contains(t) && !t.closest('.wgbx');
    hov = {
      row: inCanvas ? t.closest('.wgb-row') : null,
      col: inCanvas ? t.closest('.wgb-col') : null,
      mod: inCanvas ? t.closest('.wgb-m') : null
    };
    placeHover();
  }
  function placeHover() {
    place(OV.row, hov.row); place(OV.col, hov.col); place(OV.mod, hov.mod);
    if (hov.mod && hov.mod.isConnected) {
      const f = find(hov.mod.dataset.fid);
      if (f) { $('.wgbx-tb-l', OV.mod).textContent = nodeName(f.node); OV.mod.classList.toggle('is-subrow', f.node.t === 'subrow'); }
    }
    placeResizers();
    clipOverlay();
  }
  function placeSel() {
    const t = state.sel && !state.preview ? root.querySelector(`[data-fid="${state.sel}"]`) : null;
    const r = place(OV.sel, t);
    if (r) {
      const f = find(state.sel);
      $('.wgbx-sel-l', OV.sel).textContent = f ? nodeName(f.node) : '';
      OV.sel.className = 'wgbx-selbox wgbx-sel-' + (f ? f.node.k : '');
      OV.sel.classList.toggle('wgbx-top-tight', r.top < 30);
    }
    placeSpacing();
    clipOverlay();
  }
  /*
   * Drag handles on the selected element: padding (green), margins (orange), the space between
   * columns or modules, a spacer's height and a module's width. Values go to the device being edited.
   */
  const SIDE = { t: 'top', r: 'right', b: 'bottom', l: 'left' };
  const pxOf = v => parseFloat(v) || 0;
  function placeSpacing() {
    if (!OV.sp) return;
    if (spDrag) return; // Redrawn when the drag ends.
    OV.sp.innerHTML = '';
    const elx = state.sel && !state.preview && !drag ? root.querySelector(`[data-fid="${state.sel}"]`) : null;
    const f = elx && find(state.sel);
    if (!f) return;
    const n = f.node, r = elx.getBoundingClientRect(), cs = getComputedStyle(elx);
    if (r.width < 24 || r.height < 12) return;
    const hs = [];
    const H = (type, side, x, y, title, extra) => hs.push(`<div class="wgbx-sp-h is-${type} is-${side}${extra || ''}" data-type="${type}" data-side="${side}" style="left:${Math.round(x)}px;top:${Math.round(y)}px" title="${esc(title)}"><i></i></div>`);
    const Z = (type, x, y, w, h) => hs.push(`<div class="wgbx-sp-z is-${type}" style="left:${Math.round(x)}px;top:${Math.round(y)}px;width:${Math.max(0, Math.round(w))}px;height:${Math.max(0, Math.round(h))}px"></div>`);
    const pt = pxOf(cs.paddingTop), pr = pxOf(cs.paddingRight), pb = pxOf(cs.paddingBottom), pl = pxOf(cs.paddingLeft);
    const mt = pxOf(cs.marginTop), mb = pxOf(cs.marginBottom);
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    // Tinted areas show the space each handle controls.
    Z('pad', r.left, r.top, r.width, pt); Z('pad', r.left, r.bottom - pb, r.width, pb); Z('pad', r.left, r.top + pt, pl, r.height - pt - pb); Z('pad', r.right - pr, r.top + pt, pr, r.height - pt - pb);
    Z('mar', r.left, r.top - Math.max(0, mt), r.width, Math.max(0, mt)); Z('mar', r.left, r.bottom, r.width, Math.max(0, mb));
    H('pad', 't', cx, r.top + pt, 'Drag to change the top padding');
    H('pad', 'b', cx, r.bottom - pb, 'Drag to change the bottom padding');
    if (r.height > 60) {
      H('pad', 'l', r.left + pl, cy, 'Drag to change the left padding');
      H('pad', 'r', r.right - pr, cy, 'Drag to change the right padding');
    }
    const mx = r.left + Math.min(r.width * 0.25, 90);
    H('mar', 't', mx, r.top - mt, 'Drag to change the top margin');
    H('mar', 'b', mx, r.bottom + mb, 'Drag to change the bottom margin');
    // Space between columns (row or subrow selected) or between modules (column selected).
    const inner = n.k === 'row' ? elx.querySelector(':scope > .wgb-row-inner') : (n.t === 'subrow' ? elx.querySelector('.wgb-row-inner') : null);
    if (inner) {
      const cols = Array.from(inner.children).filter(c => c.classList.contains('wgb-col'));
      for (let i = 0; i < cols.length - 1; i++) {
        const a = cols[i].getBoundingClientRect(), b = cols[i + 1].getBoundingClientRect();
        if (Math.abs(a.top - b.top) > 2 || b.left < a.right - 1) continue;
        H('gap', 'x', (a.right + b.left) / 2, Math.max(a.top, r.top + pt) + 18, 'Drag to change the space between columns');
      }
    }
    if (n.k === 'col') {
      const mods = Array.from(elx.querySelectorAll(':scope > .wgb-m, :scope > .wgb-col-inner > .wgb-m'));
      for (let i = 0; i < mods.length - 1; i++) {
        const a = mods[i].getBoundingClientRect(), b = mods[i + 1].getBoundingClientRect();
        H('mgap', 'y', r.left + r.width - 40, (a.bottom + b.top) / 2, 'Drag to change the space between modules');
      }
    }
    if (n.k === 'mod' && n.t === 'spacer') H('height', 'b', cx + 40, r.bottom, 'Drag to change the height', ' is-size');
    if (n.k === 'mod' && n.t !== 'subrow') H('width', 'r', r.right, cy, 'Drag to change the width', ' is-size');
    OV.sp.innerHTML = hs.join('');
  }
  let spDrag = null;
  function startSpacing(e, h) {
    if (e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    const f = find(state.sel); if (!f) return;
    const n = f.node, elx = root.querySelector(`[data-fid="${n.id}"]`); if (!elx) return;
    const type = h.dataset.type, side = h.dataset.side, dev = state.device, cs = getComputedStyle(elx);
    const k = (base, resp) => resp && dev !== 'desktop' ? base + '_' + dev : base;
    const sx = e.clientX, sy = e.clientY;
    let field, start, apply, label;
    if (type === 'pad' || type === 'mar') {
      field = k(type === 'pad' ? 'padding' : 'margin', true);
      const cssName = (type === 'pad' ? 'padding' : 'margin') + SIDE[side][0].toUpperCase() + SIDE[side].slice(1);
      start = pxOf(cs[cssName]);
      // Desktop starts from the full current value (including defaults); tablet and phone only override what's dragged.
      const base = dev === 'desktop' ? val(n, field) : n.s[field];
      const cur = isBox(base) ? clone(base) : { u: 'px' };
      if (cur.u && cur.u !== 'px') ['t', 'r', 'b', 'l'].forEach(x => { cur[x] = String(Math.round(pxOf(cs[(type === 'pad' ? 'padding' : 'margin') + SIDE[x][0].toUpperCase() + SIDE[x].slice(1)]))); });
      cur.u = 'px';
      const opp = { t: 'b', b: 't', l: 'r', r: 'l' }[side];
      label = (type === 'pad' ? 'Padding ' : 'Margin ') + SIDE[side];
      apply = (v, ev) => {
        const val = String(Math.round(v)), o = clone(cur);
        const all = ev.altKey, pair = ev.shiftKey && !all;
        (all ? ['t', 'r', 'b', 'l'] : pair ? [side, opp] : [side]).forEach(x => { o[x] = val; });
        n.s[field] = o;
        return (all ? (type === 'pad' ? 'Padding' : 'Margin') + ' all sides' : pair ? label + ' and ' + SIDE[opp] : label) + ' · ' + val + 'px';
      };
    } else if (type === 'gap' || type === 'mgap') {
      field = k(type, true);
      start = type === 'gap' ? pxOf(getComputedStyle(n.k === 'row' ? elx.querySelector(':scope > .wgb-row-inner') : elx.querySelector('.wgb-row-inner')).columnGap) : pxOf(cs.rowGap);
      apply = v => { n.s[field] = Math.round(v) + 'px'; return (type === 'gap' ? 'Space between columns' : 'Space between modules') + ' · ' + Math.round(v) + 'px'; };
    } else if (type === 'height') {
      field = k('height', true); start = elx.getBoundingClientRect().height;
      apply = v => { n.s[field] = Math.round(v) + 'px'; return 'Height · ' + Math.round(v) + 'px'; };
    } else if (type === 'width') {
      field = k('maxWidth', true); start = elx.getBoundingClientRect().width;
      const full = elx.parentElement.getBoundingClientRect().width;
      apply = v => {
        if (v >= full - 2) { delete n.s[field]; return 'Width · full'; }
        n.s[field] = Math.round(v) + 'px'; return 'Width · ' + Math.round(v) + 'px (max ' + Math.round(full) + ')';
      };
    }
    spDrag = { type, side };
    resizing = true;
    document.documentElement.classList.add('wgbx-resizing', type === 'pad' && (side === 'l' || side === 'r') || type === 'gap' || type === 'width' ? 'wgbx-rz-x' : 'wgbx-rz-y');
    h.classList.add('is-active');
    const move = ev => {
      let d;
      if (side === 'l') d = ev.clientX - sx; else if (side === 'r' || side === 'x') d = (type === 'pad' ? sx - ev.clientX : ev.clientX - sx) * (type === 'gap' ? 2 : 1);
      else if (side === 't') d = type === 'mar' ? sy - ev.clientY : ev.clientY - sy;
      else d = type === 'pad' ? sy - ev.clientY : ev.clientY - sy;
      let v = start + d;
      if (ev.ctrlKey || ev.metaKey) v = Math.round(v / 10) * 10; // Snap to 10px.
      const min = type === 'mar' ? -400 : 0;
      v = Math.max(min, Math.min(type === 'width' ? 4000 : 800, v));
      const text = apply(v, ev);
      updateCss();
      OV.tip.style.cssText = `display:block;left:${ev.clientX}px;top:${ev.clientY - 40}px`;
      OV.tip.textContent = text;
      resizing = false; placeHover(); placeSel(); resizing = true;
      h.style.left = (type === 'pad' && (side === 'l' || side === 'r')) || type === 'gap' || type === 'width' ? ev.clientX + 'px' : h.style.left;
      h.style.top = (side === 't' || side === 'b' || side === 'y') ? ev.clientY + 'px' : h.style.top;
    };
    const up = () => {
      document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up);
      resizing = false; spDrag = null; OV.tip.style.display = 'none';
      document.documentElement.classList.remove('wgbx-resizing', 'wgbx-rz-x', 'wgbx-rz-y');
      commit(); updateCss(); placeSel();
      if (state.view === 'settings') renderPanel();
    };
    document.addEventListener('pointermove', move); document.addEventListener('pointerup', up);
  }

  function placeResizers() {
    OV.rz.innerHTML = '';
    const col = hov.col;
    if (!col || !col.isConnected || state.preview) return;
    const inner = col.parentElement;
    const owner = inner && inner.parentElement;
    if (!owner || !owner.dataset.fid) return;
    const cols = Array.from(inner.children).filter(c => c.classList.contains('wgb-col'));
    for (let i = 0; i < cols.length - 1; i++) {
      const a = cols[i].getBoundingClientRect(), b = cols[i + 1].getBoundingClientRect();
      if (Math.abs(a.top - b.top) > 2 || b.left < a.right - 1) continue; // stacked
      const h = document.createElement('div');
      h.className = 'wgbx-resizer';
      h.title = 'Drag to resize columns';
      const top = Math.min(a.top, b.top), height = Math.max(a.bottom, b.bottom) - top;
      h.style.cssText = `left:${(a.right + b.left) / 2}px;top:${top}px;height:${height}px`;
      h.dataset.owner = owner.dataset.fid; h.dataset.i = i;
      OV.rz.appendChild(h);
    }
  }
  // Outlines, labels, toolbars and spacing handles only ever draw over the visible page: never on the
  // side panel, and never on top of the site's sticky header or the WordPress toolbar.
  function clipOverlay() {
    const L = document.getElementById('wgbx-overlay'); if (!L) return;
    const panel = document.getElementById('wgbx-panel');
    let left = 0, top = 0;
    if (panel && !state.preview) { const r = panel.getBoundingClientRect(); if (r.right > 0) left = Math.round(r.right); }
    const x = Math.round(left + (innerWidth - left) / 2);
    for (let y = 0, guard = 0; y < innerHeight / 2 && guard < 12; guard++) {
      let fixed = null;
      for (const e of document.elementsFromPoint(x, y + 1)) {
        if (e.closest('#wgbx-app') || (root && root.contains(e))) continue;
        for (let a = e; a && a !== document.body && a !== document.documentElement; a = a.parentElement) {
          const pos = getComputedStyle(a).position;
          if (pos === 'fixed' || pos === 'sticky') { const r = a.getBoundingClientRect(); if (r.top <= y + 1 && r.bottom > y + 1 && r.height < innerHeight / 2) { fixed = r; } break; }
        }
        if (fixed) break;
      }
      if (!fixed) break;
      top = Math.max(top, Math.round(fixed.bottom)); y = top;
    }
    const clip = `inset(${top}px 0 0 ${left}px)`;
    if (L.style.clipPath !== clip) L.style.clipPath = clip;
    // A toolbar whose element has scrolled up under the header slides down to stay in reach,
    // as long as enough of the element is still on screen.
    L.querySelectorAll('.wgbx-hl').forEach(hl => {
      const tbar = hl.querySelector('.wgbx-tb'); if (!tbar) return;
      tbar.style.translate = '';
      if (getComputedStyle(hl).display === 'none') return;
      const h = hl.getBoundingClientRect(), t = tbar.getBoundingClientRect();
      if (t.height && t.top < top + 4 && h.bottom > top + t.height + 16) tbar.style.translate = `0 ${Math.round(top + 6 - t.top)}px`;
    });
    // Two toolbars never sit on top of each other: the module's or column's steps below the row's.
    const bars = Array.from(L.querySelectorAll('.wgbx-tb')).filter(b => b.offsetParent && getComputedStyle(b.parentNode).display !== 'none');
    for (let i = 0; i < bars.length; i++) {
      for (let j = i + 1; j < bars.length; j++) {
        const a = bars[i].getBoundingClientRect(), c = bars[j].getBoundingClientRect();
        if (a.width && c.width && a.left < c.right && c.left < a.right && a.top < c.bottom && c.top < a.bottom) {
          const low = bars[j].classList.contains('wgbx-tb-row') ? bars[i] : bars[j], other = low === bars[i] ? c : a, mine = low.getBoundingClientRect();
          const cur = parseFloat((low.style.translate || '0 0').split(' ')[1]) || 0;
          low.style.translate = `0 ${Math.round(cur + other.bottom + 6 - mine.top)}px`;
        }
      }
    }
  }
  const reposition = () => { if (!root) return; placeHover(); placeSel(); };
  let rafPending = false;
  const scheduleReposition = () => { if (rafPending) return; rafPending = true; requestAnimationFrame(() => { rafPending = false; reposition(); }); };

  function startResize(e, ownerId, i) {
    e.preventDefault();
    const f = find(ownerId); if (!f) return;
    const owner = f.node;
    const ownerEl = root.querySelector(`[data-fid="${ownerId}"]`);
    const cols = Array.from(ownerEl.querySelector(':scope > .wgb-row-inner').children).filter(c => c.classList.contains('wgb-col'));
    const a = cols[i].getBoundingClientRect(), b = cols[i + 1].getBoundingClientRect();
    const pair = (+owner.cols[i].w) + (+owner.cols[i + 1].w);
    const total = owner.cols.reduce((s, c) => s + (+c.w), 0);
    const gap = b.left - a.right;
    const avail = b.right - a.left - gap;
    resizing = true;
    document.documentElement.classList.add('wgbx-resizing');
    const move = ev => {
      let fr = (ev.clientX - a.left - gap / 2) / avail;
      fr = Math.min(0.92, Math.max(0.08, fr));
      owner.cols[i].w = round2(pair * fr);
      owner.cols[i + 1].w = round2(pair - owner.cols[i].w);
      updateCss();
      OV.tip.style.cssText = `display:block;left:${ev.clientX}px;top:${ev.clientY - 34}px`;
      OV.tip.textContent = `${Math.round(owner.cols[i].w / total * 100)}% · ${Math.round(owner.cols[i + 1].w / total * 100)}%`;
      resizing = false; placeHover(); placeSel(); resizing = true;
    };
    const up = () => {
      document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up);
      resizing = false; OV.tip.style.display = 'none';
      document.documentElement.classList.remove('wgbx-resizing');
      commit('resize');
      if (state.sel === ownerId && state.view === 'settings') renderPanel();
    };
    document.addEventListener('pointermove', move); document.addEventListener('pointerup', up);
  }

  // Drag & drop
  let drag = null;
  // Only one press can be in progress, so a drag or click always adds the item exactly once.
  let pressing = false;
  function pendDrag(e, p) {
    if (e.button !== 0 || pressing || drag) return;
    pressing = true;
    e.preventDefault();
    const sx = e.clientX, sy = e.clientY;
    const move = ev => {
      if (!drag && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 5) beginDrag(p, ev);
      if (drag) { drag.x = ev.clientX; drag.y = ev.clientY; dragMove(); }
    };
    const end = (ok) => {
      document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', cancel); document.removeEventListener('keydown', key, true);
      pressing = false;
      if (drag) finishDrag(ok); else if (ok && p.click) p.click();
    };
    const up = () => end(true);
    const cancel = () => end(false);
    const key = ev => { if (ev.key === 'Escape') { ev.stopPropagation(); end(false); } };
    document.addEventListener('pointermove', move); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', cancel); document.addEventListener('keydown', key, true);
  }
  function beginDrag(p, ev) {
    drag = { p, x: ev.clientX, y: ev.clientY, target: null };
    drag.ghost = el(`<div class="wgbx wgbx-ghost">${svg(p.icon || 'box', 15)}<span>${esc(p.label || '')}</span></div>`);
    app.appendChild(drag.ghost);
    if (p.id) { drag.src = root.querySelector(`[data-fid="${p.id}"]`); if (drag.src) drag.src.classList.add('wgbx-drag-src'); }
    document.documentElement.classList.add('wgbx-dragging');
    [OV.row, OV.col, OV.mod].forEach(b => { b.style.display = 'none'; });
    OV.rz.innerHTML = ''; OV.sp.innerHTML = '';
    closePop();
    autoScroll();
  }
  function autoScroll() {
    if (!drag) return;
    const edge = 80; let dy = 0;
    if (drag.y < edge) dy = -Math.ceil((edge - drag.y) / 5);
    else if (drag.y > innerHeight - edge) dy = Math.ceil((drag.y - (innerHeight - edge)) / 5);
    if (dy) { window.scrollBy(0, dy); dragMove(); }
    drag.raf = requestAnimationFrame(autoScroll);
  }
  const isModPayload = p => p.kind === 'new-mod' || p.kind === 'mod';
  const isSubrowPayload = p => (p.kind === 'new-mod' && p.type === 'subrow') || (p.kind === 'mod' && (find(p.id) || {}).node && find(p.id).node.t === 'subrow');
  function dragMove() {
    const { x, y } = drag;
    drag.ghost.style.transform = `translate(${x + 14}px, ${y + 12}px)`;
    const t = findTarget(x, y);
    drag.target = t;
    OV.line.style.display = 'none'; OV.box.style.display = 'none';
    if (!t) return;
    if (t.box) Object.assign(OV.box.style, { display: 'block', top: t.box.top + 'px', left: t.box.left + 'px', width: t.box.width + 'px', height: t.box.height + 'px' });
    else Object.assign(OV.line.style, { display: 'block', top: (t.line.y - 2) + 'px', left: t.line.x + 'px', width: t.line.w + 'px' });
  }
  function findTarget(x, y) {
    const t = document.elementFromPoint(x, y);
    if (!t || !root.contains(t)) return null;
    const p = drag.p;
    if (isModPayload(p)) {
      let col = t.closest('.wgb-col');
      if (col && drag.src && drag.src.contains(col)) col = drag.src.parentElement.closest('.wgb-col');
      if (col && isSubrowPayload(p)) { const outer = col.parentElement.closest('.wgb-m-subrow'); if (outer) col = outer.parentElement.closest('.wgb-col'); }
      if (col) {
        const items = Array.from(col.children).filter(k => k.classList.contains('wgb-m') && k !== drag.src);
        const cr = col.getBoundingClientRect();
        if (!items.length) return { type: 'col', colId: col.dataset.fid, index: 0, box: cr };
        let idx = items.length;
        for (let i = 0; i < items.length; i++) { const r = items[i].getBoundingClientRect(); if (y < r.top + r.height / 2) { idx = i; break; } }
        let ly;
        if (idx === 0) ly = items[0].getBoundingClientRect().top - 3;
        else if (idx === items.length) ly = items[items.length - 1].getBoundingClientRect().bottom + 3;
        else ly = (items[idx - 1].getBoundingClientRect().bottom + items[idx].getBoundingClientRect().top) / 2;
        return { type: 'col', colId: col.dataset.fid, index: idx, line: { x: cr.left, y: ly, w: cr.width } };
      }
    }
    const rows = Array.from(root.children).filter(r => r.classList.contains('wgb-row') && r !== drag.src);
    const rr = root.getBoundingClientRect();
    if (!rows.length) return { type: 'root', index: 0, box: rr };
    let idx = rows.length;
    for (let i = 0; i < rows.length; i++) { const r = rows[i].getBoundingClientRect(); if (y < r.top + r.height / 2) { idx = i; break; } }
    const ly = idx === rows.length ? rows[rows.length - 1].getBoundingClientRect().bottom : rows[idx].getBoundingClientRect().top;
    return { type: 'root', index: idx, line: { x: rr.left, y: ly, w: rr.width } };
  }
  function finishDrag(ok) {
    cancelAnimationFrame(drag.raf);
    const { p, target } = drag;
    drag.ghost.remove();
    if (drag.src) drag.src.classList.remove('wgbx-drag-src');
    document.documentElement.classList.remove('wgbx-dragging');
    OV.line.style.display = 'none'; OV.box.style.display = 'none';
    drag = null;
    if (ok && target) performDrop(p, target);
  }
  function performDrop(p, t) {
    let nodes;
    if (p.kind === 'new-mod') nodes = [newMod(p.type)];
    else if (p.kind === 'new-rows') nodes = p.rows();
    else { const n = find(p.id); if (!n) return; nodes = [n.node]; n.list.splice(n.index, 1); }
    const first = nodes[0];
    if (first.k === 'mod') {
      const colF = t.type === 'col' ? find(t.colId) : null;
      if (colF) colF.node.mods.splice(t.index, 0, first);
      else { const r = newRow(); r.cols[0].mods.push(first); state.rows.splice(t.index, 0, r); }
    } else {
      state.rows.splice(t.type === 'root' ? t.index : state.rows.length, 0, ...nodes);
    }
    commit(); renderCanvas(); select(first.id);
  }

  // Actions
  function select(id, opts = {}) {
    if (!id || !find(id)) { state.sel = null; if (state.view === 'settings') state.view = state.lastView; renderPanel(); placeSel(); return; }
    if (state.sel !== id) { state.tab = 'content'; state.repOpen = {}; }
    state.sel = id;
    if (state.view !== 'settings') state.lastView = state.view;
    state.view = 'settings';
    renderPanel(); placeSel();
    if (opts.scroll) { const t = root.querySelector(`[data-fid="${id}"]`); if (t) t.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  }
  function insertionPoint() {
    const f = state.sel && find(state.sel);
    if (!f) return null;
    if (f.node.k === 'mod') return { list: f.list, index: f.index + 1 };
    if (f.node.k === 'col') return { list: f.node.mods, index: f.node.mods.length };
    if (f.node.k === 'row') return { list: f.node.cols[0].mods, index: f.node.cols[0].mods.length };
    return null;
  }
  function addModuleNode(m) {
    const ip = insertionPoint();
    if (ip) ip.list.splice(ip.index, 0, m);
    else { const r = newRow(); r.cols[0].mods.push(m); state.rows.push(r); }
    commit(); renderCanvas(); select(m.id, { scroll: true });
  }
  function insertRows(rows, replace) {
    if (replace) state.rows = rows;
    else {
      const path = state.sel ? pathTo(state.sel) : [];
      const at = path.length ? state.rows.indexOf(path[0]) + 1 : state.rows.length;
      state.rows.splice(at, 0, ...rows);
    }
    commit(); renderCanvas();
    if (rows[0]) select(rows[0].id, { scroll: true });
  }
  function duplicate(id) {
    const f = find(id); if (!f) return;
    const c = reId(clone(f.node));
    f.list.splice(f.index + 1, 0, c);
    if (c.k === 'col') { const n = f.parent.cols.length; f.parent.cols.forEach(col => { col.w = round2(100 / n); }); }
    commit(); renderCanvas(); select(c.id);
    toast(nodeName(c) + ' duplicated');
  }
  function del(id) {
    const f = find(id); if (!f) return;
    if (f.node.k === 'col' && f.list.length === 1) { toast('A row needs at least one column. Delete the row instead.', { type: 'warn' }); return; }
    f.list.splice(f.index, 1);
    if (f.node.k === 'col') rescale(f.parent);
    if (state.sel && !find(state.sel)) { state.sel = null; state.view = state.lastView; }
    commit(); renderCanvas(); renderPanel();
    toast(nodeName(f.node) + ' deleted', { action: { label: 'Undo', fn: undo } });
  }
  function copyNode(id) {
    const f = find(id); if (!f) return;
    store.set('wgb-clipboard', clone(f.node));
    toast(nodeName(f.node) + ' copied. Paste it with Ctrl+V, on this page or another one.');
  }
  function pasteNode() {
    const c = store.get('wgb-clipboard');
    if (!c || !c.k) { toast('Nothing to paste yet'); return; }
    const n = reId(clone(c));
    if (n.k === 'row') insertRows([n]);
    else if (n.k === 'mod') addModuleNode(n);
    else if (n.k === 'col') {
      const path = state.sel ? pathTo(state.sel) : [];
      const owner = path.length ? path[0] : null;
      if (!owner) { insertRows([Object.assign(newRow(), { cols: [n] })]); return; }
      owner.cols.push(n); owner.cols.forEach(col => { col.w = round2(100 / owner.cols.length); });
      commit(); renderCanvas(); select(n.id);
    }
  }
  function contentKeys(n) {
    if (n.k !== 'mod') return ['cssId'];
    return (MOD[n.t].content || []).map(f => f.k).concat(['cssId']);
  }
  function copyStyle(n) {
    const keys = contentKeys(n);
    const s = {};
    Object.keys(n.s).forEach(k => { if (!keys.includes(k)) s[k] = clone(n.s[k]); });
    store.set('wgb-style-clipboard', { k: n.k, t: n.t, s });
    toast('Style copied');
  }
  function pasteStyle(n) {
    const c = store.get('wgb-style-clipboard');
    if (!c) { toast('Copy a style first'); return; }
    if (c.k !== n.k) { toast(`That style came from a ${c.k === 'mod' ? 'module' : c.k}, not a ${n.k === 'mod' ? 'module' : n.k}`, { type: 'warn' }); return; }
    Object.assign(n.s, clone(c.s));
    commit(); renderCanvas(); renderPanel();
    toast('Style pasted');
  }
  function resetStyle(n) {
    const keys = contentKeys(n);
    Object.keys(n.s).forEach(k => { if (!keys.includes(k)) delete n.s[k]; });
    commit(); renderCanvas(); renderPanel();
  }
  function setDevice(d) {
    state.device = d;
    root.classList.remove('wgb-dev-desktop', 'wgb-dev-tablet', 'wgb-dev-mobile');
    root.classList.add('wgb-dev-' + d);
    $$('[data-dev]', app).forEach(b => b.classList.toggle('on', b.dataset.dev === d));
    if (state.view === 'settings') renderPanel();
    setTimeout(reposition, 30); setTimeout(reposition, 320);
  }
  function togglePreview(force) {
    state.preview = typeof force === 'boolean' ? force : !state.preview;
    document.documentElement.classList.toggle('wgbx-preview', state.preview);
    closePop(); hideFmt();
    renderCanvas();
    if (state.preview) { [OV.row, OV.col, OV.mod, OV.sel].forEach(b => { b.style.display = 'none'; }); OV.rz.innerHTML = ''; OV.sp.innerHTML = ''; playAllAnims(); }
    else placeSel();
  }
  const ANIM_KF = {
    'fade-in': [{ opacity: 0 }, { opacity: 1 }],
    'fade-up': [{ opacity: 0, transform: 'translateY(36px)' }, { opacity: 1, transform: 'none' }],
    'fade-down': [{ opacity: 0, transform: 'translateY(-36px)' }, { opacity: 1, transform: 'none' }],
    'slide-left': [{ opacity: 0, transform: 'translateX(-60px)' }, { opacity: 1, transform: 'none' }],
    'slide-right': [{ opacity: 0, transform: 'translateX(60px)' }, { opacity: 1, transform: 'none' }],
    'zoom-in': [{ opacity: 0, transform: 'scale(.88)' }, { opacity: 1, transform: 'none' }]
  };
  function playAnim(elx, delay) {
    const kf = ANIM_KF[elx.dataset.wgbAnim];
    if (kf && elx.animate) elx.animate(kf, { duration: 750, delay: delay != null ? delay : (+elx.dataset.wgbDelay || 0), easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
  }
  function playAllAnims() {
    $$('[data-wgb-anim]', root).forEach(e => { const r = e.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) playAnim(e); });
  }

  // Saving, revisions, library
  function payload() {
    return { data: { v: 1, rows: state.rows, icons: keptIcons(state.rows) }, html: renderRows(state.rows, false), css: buildCss(state.rows, false), layout: state.layout, pageOptions: state.pageOpts };
  }
  const pageOptsChanged = () => (Array.isArray(CFG.pageOptions) ? CFG.pageOptions : []).some(o => String(o.value || '') !== String(state.pageOpts[o.key] || ''));
  async function save() {
    if (state.saving) return;
    state.saving = true; updateSaveUi();
    const layoutChanged = state.layout !== (CFG.layout || 'theme') || pageOptsChanged();
    try {
      const body = payload();
      if (DEMO) {
        const prev = store.get('wgb-demo-data');
        if (prev && prev.rows) { const revs = store.get('wgb-demo-revs') || []; revs.unshift({ t: Math.floor(Date.now() / 1000), user: 'You', data: { rows: prev.rows } }); store.set('wgb-demo-revs', revs.slice(0, 10)); CFG.revisions = revs.slice(0, 10); }
        if (!store.set('wgb-demo-data', { rows: state.rows, layout: state.layout, html: body.html, css: body.css, t: Date.now() })) throw new Error('browser storage is full (try smaller images)');
        await new Promise(r => setTimeout(r, 250));
      } else {
        const res = await fetch(CFG.restUrl, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': CFG.nonce }, body: JSON.stringify(body) });
        const j = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(j.message || ('HTTP ' + res.status));
        if (Array.isArray(j.revisions)) CFG.revisions = j.revisions;
      }
      savedSnap = snap(); CFG.layout = state.layout;
      (Array.isArray(CFG.pageOptions) ? CFG.pageOptions : []).forEach(o => { o.value = state.pageOpts[o.key] || ''; });
      store.del(draftKey);
      toast('Saved');
      if (layoutChanged && !DEMO && !CFG.autoSave) { toast('Applying the new page settings…'); setTimeout(() => { allowLeave = true; location.reload(); }, 600); }
      state.saving = false; updateSaveUi();
      return true;
    } catch (err) {
      toast('Couldn’t save: ' + err.message, { type: 'err', ms: 6000 });
    }
    state.saving = false; updateSaveUi();
    return false;
  }
  async function saveLibrary() {
    if (DEMO) { store.set('wgb-demo-library', CFG.library); return; }
    if (!CFG.libraryUrl) throw new Error('only Editors and Administrators can change My Blocks');
    const res = await fetch(CFG.libraryUrl, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': CFG.nonce }, body: JSON.stringify({ items: CFG.library }) });
    if (!res.ok) throw new Error('HTTP ' + res.status);
  }
  function saveToLibrary(id) {
    const f = find(id); if (!f) return;
    const m = modal('Save to My Blocks', `<label class="wgbx-mlabel">Block name</label><input class="wgbx-minput" type="text" value="${esc(snippet(f.node.cols ? f.node.cols[0].mods[0] || {} : f.node) || 'My block')}" maxlength="60">`, [
      { label: 'Cancel' },
      { label: 'Save block', primary: true, fn: async mm => {
        const name = $('input', mm).value.trim() || 'My block';
        CFG.library = [{ id: uid(), name, rows: [clone(f.node)] }].concat(CFG.library || []).slice(0, 60);
        try { await saveLibrary(); toast('Saved to My Blocks'); if (state.view === 'blocks') renderPanel(); } catch (e) { toast('Couldn’t save block: ' + e.message, { type: 'err' }); }
      } }
    ]);
    setTimeout(() => { const i = $('input', m.el); i.focus(); i.select(); }, 30);
  }

  // Panel
  function renderPanel() {
    const body = $('#wgbx-body');
    $$('.wgbx-nav [data-view]', app).forEach(b => b.classList.toggle('on', b.dataset.view === state.view));
    $('#wgbx-panel').classList.toggle('is-settings', state.view === 'settings');
    if (state.view === 'settings' && !(state.sel && find(state.sel))) state.view = state.lastView || 'add';
    const scroll = body.scrollTop;
    body.innerHTML = '';
    // Each view draws into its own fresh container, so its event listeners go away with it
    // instead of piling up on the panel every time the view changes.
    const view = document.createElement('div');
    view.className = 'wgbx-view';
    body.appendChild(view);
    if (state.view === 'add') renderAddView(view);
    else if (state.view === 'blocks') renderBlocksView(view);
    else if (state.view === 'layers') renderLayersView(view);
    else { renderSettings(view); body.scrollTop = scroll; }
  }

  function renderAddView(body) {
    body.innerHTML = `<div class="wgbx-search">${svg('search', 14)}<input type="search" placeholder="Search modules…" value="${esc(state.q)}"></div>` +
      CATS.filter(cat => Object.keys(MOD).some(t => MOD[t].cat === cat && !MOD[t].hidden)).map(cat => `<div class="wgbx-cat"><div class="wgbx-cat-t">${cat}</div><div class="wgbx-tiles">${Object.keys(MOD).filter(t => MOD[t].cat === cat && !MOD[t].hidden).map(t => `<div class="wgbx-tile" data-mod="${t}" title="Drag onto the page, or click to add">${svg(MOD[t].icon, 20)}<span>${MOD[t].label}</span></div>`).join('')}</div></div>`).join('') +
      (CFG.pro ? '' : (() => { const t = PRO_TEASERS.filter(x => !MOD[x.type]); return t.length ? `<div class="wgbx-tip wgbx-pro-note">${svg('layers', 13)}<span>More modules, such as ${esc(t.slice(0, 3).map(x => x.label).join(', '))}, come with <a href="${esc(proLink('panel'))}" target="_blank" rel="noopener">Webgrade Page Builder Pro</a>.</span></div>` : ''; })()) +
      `<div class="wgbx-tip">${svg('zap', 13)}<span><b>Drag</b> a tile onto the page, or <b>click</b> it to drop it after the selected element.</span></div>`;
    const q = $('input', body);
    const filter = () => {
      state.q = q.value;
      const s = q.value.toLowerCase().trim();
      $$('.wgbx-tile', body).forEach(t => { const lab = t.textContent.toLowerCase(); t.style.display = !s || lab.includes(s) ? '' : 'none'; });
      $$('.wgbx-cat', body).forEach(c => { c.style.display = $$('.wgbx-tile', c).some(t => t.style.display !== 'none') ? '' : 'none'; });
    };
    q.addEventListener('input', filter); filter();
    body.addEventListener('pointerdown', e => {
      const tile = e.target.closest('.wgbx-tile');
      if (!tile) return;
      const t = tile.dataset.mod;
      pendDrag(e, { kind: 'new-mod', type: t, label: MOD[t].label, icon: MOD[t].icon, click: () => addModuleNode(newMod(t)) });
    });
  }

  function blockCard(key, name, rowsFn, extra = '') {
    return `<div class="wgbx-block" data-block="${key}" title="Drag onto the page, or click to insert"><div class="wgbx-block-prev"><div class="wgbx-block-scale wgb-layout">${renderRows(rowsFn(), false)}</div></div><div class="wgbx-block-n"><span>${esc(name)}</span>${extra}</div></div>`;
  }
  function renderBlocksView(body) {
    const previews = {};
    Object.keys(BLOCKS).forEach(k => { previews[k] = blockRows(k); });
    (CFG.library || []).forEach(b => { previews['lib:' + b.id] = clone(b.rows).map(reId); });
    blockCss.textContent = buildCss(Object.values(previews).flat(), false);
    const lib = CFG.library || [];
    const groups = {};
    Object.keys(BLOCKS).forEach(k => { const g = BLOCKS[k].cat || 'Ready-made sections'; (groups[g] = groups[g] || []).push(k); });
    body.innerHTML = `${Object.keys(groups).map(g => `<div class="wgbx-cat-t">${esc(g)}</div><div class="wgbx-blocks">${groups[g].map(k => blockCard(k, BLOCKS[k].name, () => previews[k])).join('')}</div>`).join('')}
      <div class="wgbx-cat-t">My blocks</div>${lib.length ? `<div class="wgbx-blocks">${lib.map(b => blockCard('lib:' + b.id, b.name, () => previews['lib:' + b.id], `<button type="button" data-libdel="${b.id}" title="Delete">${svg('trash', 12)}</button>`)).join('')}</div>` : `<div class="wgbx-tip">${svg('bookmark', 13)}<span>Hover any row and click the bookmark icon to keep it here. Saved blocks work on every page.</span></div>`}`;
    requestAnimationFrame(() => $$('.wgbx-block-prev', body).forEach(p => { const s = p.firstElementChild; const k = p.clientWidth / 1200; s.style.transform = `scale(${k})`; p.style.height = Math.min(170, Math.max(60, s.scrollHeight * k)) + 'px'; }));
    const rowsFor = key => key.startsWith('lib:') ? clone((lib.find(b => 'lib:' + b.id === key) || { rows: [] }).rows).map(reId) : blockRows(key);
    body.addEventListener('pointerdown', e => {
      if (e.target.closest('[data-libdel]')) return;
      const card = e.target.closest('.wgbx-block'); if (!card) return;
      const key = card.dataset.block;
      pendDrag(e, { kind: 'new-rows', rows: () => rowsFor(key), label: $('.wgbx-block-n span', card).textContent, icon: 'layers', click: () => insertRows(rowsFor(key)) });
    });
    body.addEventListener('click', async e => {
      const d = e.target.closest('[data-libdel]'); if (!d) return;
      CFG.library = lib.filter(b => b.id !== d.dataset.libdel);
      try { await saveLibrary(); } catch (err) { toast('Couldn’t update My Blocks', { type: 'err' }); }
      renderPanel();
    });
  }

  function renderLayersView(body) {
    if (!state.rows.length) { body.innerHTML = `<div class="wgbx-tip">${svg('list', 13)}<span>The navigator shows the page structure once you add something.</span></div>`; return; }
    const item = (n, d) => `<div class="wgbx-layer${state.sel === n.id ? ' on' : ''} k-${n.k}" data-lid="${n.id}" style="--d:${d}">${svg(nodeIcon(n), 13)}<b>${esc(nodeName(n))}</b><em>${esc(snippet(n))}</em></div>` + (kids(n) || []).map(c => item(c, d + 1)).join('');
    body.innerHTML = `<div class="wgbx-layers">${state.rows.map(r => item(r, 0)).join('')}</div>`;
    body.addEventListener('click', e => { const l = e.target.closest('[data-lid]'); if (l) { select(l.dataset.lid, { scroll: true }); } });
    body.addEventListener('mouseover', e => {
      const l = e.target.closest('[data-lid]'); if (!l) return;
      const t = root.querySelector(`[data-fid="${l.dataset.lid}"]`);
      if (t) { hov = { row: t.closest('.wgb-row'), col: t.closest('.wgb-col'), mod: t.closest('.wgb-m') }; placeHover(); }
    });
  }

  function groupsFor(n, tab) {
    if (tab === 'advanced') return [ADV];
    if (n.k === 'row') return tab === 'content' ? [{ title: 'Row', fields: ROW_FIELDS }] : [BG, TYPO, LINKS, SPACING, BORDER];
    if (n.k === 'col') return tab === 'content' ? [{ title: 'Column', fields: COL_FIELDS }] : [BG, TYPO, LINKS, SPACING, BORDER];
    const d = MOD[n.t];
    if (tab === 'content') return [{ title: d.label, fields: d.content }];
    return [...(d.style || []), ...(d.noTypo ? [] : [TYPO, LINKS]), BG, SPACING, BORDER, SIZE];
  }

  function renderSettings(body) {
    const f = find(state.sel);
    const n = f.node;
    const path = pathTo(n.id);
    const head = el(`<div class="wgbx-set-head">
      <button type="button" class="wgbx-back" title="Back">${svg('arrowLeft')}</button>
      <div class="wgbx-set-t"><div class="wgbx-crumbs">${path.map(p => `<a data-crumb="${p.id}" class="${p.id === n.id ? 'on' : ''}">${esc(nodeName(p))}</a>`).join(svg('chev', 10))}</div><h3>${svg(nodeIcon(n), 15)} ${esc(nodeName(n))}</h3></div>
    </div>`);
    const tabs = el(`<div class="wgbx-tabs">${['content', 'style', 'advanced'].map(t => `<button type="button" data-tab="${t}" class="${state.tab === t ? 'on' : ''}">${cap(t)}</button>`).join('')}</div>`);
    body.appendChild(head); body.appendChild(tabs);
    head.addEventListener('click', e => {
      if (e.target.closest('.wgbx-back')) { select(null); return; }
      const c = e.target.closest('[data-crumb]'); if (c) select(c.dataset.crumb, { scroll: true });
    });
    tabs.addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) { state.tab = b.dataset.tab; renderPanel(); $('#wgbx-body').scrollTop = 0; } });

    if (state.device !== 'desktop') body.appendChild(el(`<div class="wgbx-devnote">${svg(DEV_ICON[state.device], 13)}<span>Editing <b>${state.device}</b> values. Fields marked with the device icon only change this screen size.</span></div>`));

    const groups = groupsFor(n, state.tab);
    groups.forEach((g, gi) => {
      const gkey = state.tab + ':' + g.title;
      const open = state.groups[gkey] !== undefined ? state.groups[gkey] : (state.tab !== 'style' || gi === 0);
      const sec = el(`<div class="wgbx-group${open ? ' open' : ''}${groups.length === 1 ? ' solo' : ''}"><button type="button" class="wgbx-group-h"><span>${esc(g.title)}</span>${svg('chevDown', 14)}</button><div class="wgbx-group-b"></div></div>`);
      $('.wgbx-group-h', sec).addEventListener('click', () => { sec.classList.toggle('open'); state.groups[gkey] = sec.classList.contains('open'); });
      const gb = $('.wgbx-group-b', sec);
      g.fields.forEach(fd => gb.appendChild(fieldEl(n, fd, fd.css !== undefined ? !!fd.css : !!g.css)));
      body.appendChild(sec);
    });
    if (state.tab === 'style') {
      const acts = el(`<div class="wgbx-style-acts"><button type="button" data-sa="copy">${svg('droplet', 13)} Copy style</button><button type="button" data-sa="paste">${svg('clipboard', 13)} Paste style</button><button type="button" data-sa="reset">${svg('undo', 13)} Reset</button></div>`);
      acts.addEventListener('click', e => { const b = e.target.closest('[data-sa]'); if (!b) return; ({ copy: copyStyle, paste: pasteStyle, reset: resetStyle })[b.dataset.sa](n); });
      body.appendChild(acts);
    }
    const foot = el(`<div class="wgbx-set-foot"><button type="button" data-fa="dup">${svg('copy', 13)} Duplicate</button><button type="button" data-fa="copy">${svg('clipboard', 13)} Copy</button><button type="button" data-fa="del" class="danger">${svg('trash', 13)} Delete</button></div>`);
    foot.addEventListener('click', e => { const b = e.target.closest('[data-fa]'); if (!b) return; ({ dup: duplicate, copy: copyNode, del })[b.dataset.fa](n.id); });
    body.appendChild(foot);
    refreshShows();
  }

  function refreshShows() {
    const f = state.sel && find(state.sel); if (!f) return;
    $$('#wgbx-body .wgbx-field').forEach(w => { const d = w._def; if (d && d.show) w.hidden = !d.show(f.node); });
  }

  function setVal(n, key, v, isCss) {
    if (v === '' || v === null || v === undefined || (isBox(v) && boxEmpty(v))) delete n.s[key];
    else n.s[key] = v;
    commit('set:' + n.id + ':' + key);
    if (isCss) updateCss(); else renderCanvas();
    scheduleReposition(); refreshShows();
  }

  // Field controls
  function splitUnit(v, units) {
    v = isEmpty(v) ? '' : String(v);
    const m = v.match(/^(-?[\d.]+)\s*([a-z%]*)$/i);
    if (m) return [m[1], units.includes(m[2]) ? m[2] : (m[2] || (units.includes('') ? '' : units[0]))];
    return [v, units[0]];
  }
  const hexOf = c => /^#[0-9a-f]{6}$/i.test(c) ? c : /^#[0-9a-f]{3}$/i.test(c) ? '#' + c.slice(1).split('').map(x => x + x).join('') : '#0176d3';

  function fieldEl(n, f, isCss) {
    const dev = state.device;
    const key = f.r && dev !== 'desktop' ? f.k + '_' + dev : f.k;
    const w = el(`<div class="wgbx-field wgbx-t-${f.t}" data-key="${key}"><div class="wgbx-label"><span>${esc(f.l || '')}</span>${f.r ? `<button type="button" class="wgbx-devbtn" title="Responsive: editing the ${dev} value. Click to switch device.">${svg(DEV_ICON[dev], 12)}</button>` : ''}<button type="button" class="wgbx-reset" title="Reset to default">${svg('undo', 11)}</button></div><div class="wgbx-ctl"></div></div>`);
    w._def = f;
    const ctl = $('.wgbx-ctl', w);
    const own = () => !isEmpty(n.s[key]) && !(isBox(n.s[key]) && boxEmpty(n.s[key]));
    const mark = () => w.classList.toggle('has-val', own());
    mark();
    const cur = val(n, key);
    const inh = f.r && dev !== 'desktop' ? (dev === 'mobile' ? (isEmpty(val(n, f.k + '_tablet')) ? val(n, f.k) : val(n, f.k + '_tablet')) : val(n, f.k)) : undefined;
    const set = v => { setVal(n, key, v, isCss); mark(); if (f.k === 'anim') { const t = root.querySelector(`[data-fid="${n.id}"]`); if (t) playAnim(t, 0); } };
    $('.wgbx-reset', w).addEventListener('click', () => { delete n.s[key]; commit(); if (isCss) updateCss(); else renderCanvas(); renderPanel(); });
    if (f.r) $('.wgbx-devbtn', w).addEventListener('click', () => setDevice(DEVS[(DEVS.indexOf(dev) + 1) % 3]));
    const inhTxt = v => isEmpty(v) ? '' : (isBox(v) ? '' : String(v));

    switch (f.t) {
      case 'text': {
        const i = el(`<input type="text" placeholder="${esc(f.ph || inhTxt(inh) || '')}">`);
        i.value = isEmpty(cur) ? '' : cur;
        i.addEventListener('input', () => set(i.value));
        ctl.appendChild(i); break;
      }
      case 'htmlv': {
        // The block's words, links and pictures as simple fields, like any other module. The code is tucked away below.
        const wrap = el(`<div class="wgbx-hv"><input type="search" class="wgbx-hv-q" placeholder="Find words in this block…"><div class="wgbx-hv-list"></div><details class="wgbx-hv-code"><summary>Edit the HTML code</summary><textarea rows="10" spellcheck="false"></textarea></details></div>`);
        const ta = $('textarea', wrap), list = $('.wgbx-hv-list', wrap), q = $('.wgbx-hv-q', wrap);
        ta.value = isEmpty(cur) ? '' : cur;
        const build = () => { htmlParts(list, ta.value, n, code => { ta.value = code; set(code); }); filter(); };
        const filter = () => { const t = q.value.trim().toLowerCase(); $$('.wgbx-hv-i', list).forEach(i => { i.hidden = !!t && i.textContent.toLowerCase().indexOf(t) < 0 && !$$('input,[contenteditable]', i).some(x => (x.value || x.textContent || '').toLowerCase().indexOf(t) > -1); }); };
        q.addEventListener('input', filter);
        ta.addEventListener('keydown', e => { if (e.key === 'Tab') { e.preventDefault(); document.execCommand('insertText', false, '  '); } });
        ta.addEventListener('input', () => { set(ta.value); build(); });
        w._rebuild = () => { if (!wrap.contains(document.activeElement)) { ta.value = val(n, key) || ''; build(); } };
        build();
        ctl.appendChild(wrap); break;
      }
      case 'textarea': case 'code': {
        const i = el(`<textarea rows="${f.t === 'code' ? 7 : 4}" spellcheck="${f.t === 'code' ? 'false' : 'true'}" placeholder="${esc(f.ph || '')}"></textarea>`);
        i.value = isEmpty(cur) ? '' : cur;
        if (f.t === 'code') i.addEventListener('keydown', e => { if (e.key === 'Tab') { e.preventDefault(); document.execCommand('insertText', false, '  '); } });
        i.addEventListener('input', () => set(i.value));
        ctl.appendChild(i); break;
      }
      case 'select': {
        const s = el(`<select>${f.o.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join('')}</select>`);
        s.value = isEmpty(cur) ? (isEmpty(inh) ? (f.o[0] ? f.o[0][0] : '') : inh) : cur;
        s.addEventListener('change', () => set(s.value));
        ctl.appendChild(s); break;
      }
      case 'choice': {
        const g = el(`<div class="wgbx-choice">${f.o.map(([v, l, ic]) => `<button type="button" data-v="${esc(v)}" title="${esc(l || v)}">${ic ? svg(ic, 14) : esc(l)}</button>`).join('')}</div>`);
        const paint = () => $$('button', g).forEach(b => { b.classList.toggle('on', String(val(n, key)) === b.dataset.v); b.classList.toggle('inh', isEmpty(val(n, key)) && String(inh) === b.dataset.v); });
        g.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; set(String(val(n, key)) === b.dataset.v && f.r ? '' : b.dataset.v); paint(); });
        paint(); ctl.appendChild(g); break;
      }
      case 'toggle': {
        const t = el(`<label class="wgbx-switch"><input type="checkbox"><i></i></label>`);
        const i = $('input', t); i.checked = !!cur;
        i.addEventListener('change', () => set(i.checked));
        ctl.appendChild(t); break;
      }
      case 'color': {
        const c = el(`<div class="wgbx-color"><label class="wgbx-sw" style="--c:${esc(cur || 'transparent')}"><input type="color"></label><input type="text" placeholder="${esc(inhTxt(inh) || 'none')}"><button type="button" class="wgbx-clear" title="Clear">${svg('x', 12)}</button></div>`);
        const sw = $('.wgbx-sw', c), pick = $('input[type=color]', c), txt = $('input[type=text]', c);
        txt.value = cur || ''; pick.value = hexOf(cur || '');
        const apply = v => { sw.style.setProperty('--c', v || 'transparent'); set(v); };
        pick.addEventListener('input', () => { txt.value = pick.value; apply(pick.value); });
        txt.addEventListener('input', () => { pick.value = hexOf(txt.value); apply(txt.value.trim()); });
        $('.wgbx-clear', c).addEventListener('click', () => { txt.value = ''; apply(''); });
        const sws = el(`<div class="wgbx-swatches">${THEME_SWATCHES.map(([s, l]) => `<button type="button" class="is-theme" style="--c:${esc(s)}" data-c="${esc(s)}" title="${esc(l)}"></button>`).join('')}${SWATCHES.map(s => `<button type="button" style="--c:${s}" data-c="${s}" title="${s}"></button>`).join('')}</div>`);
        sws.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; txt.value = b.dataset.c; pick.value = hexOf(b.dataset.c); apply(b.dataset.c); });
        ctl.appendChild(c); ctl.appendChild(sws); break;
      }
      case 'unit': {
        const units = f.u || ['px'];
        let [num, unit] = splitUnit(cur, units);
        const [inum] = splitUnit(inh, units);
        const box = el(`<div class="wgbx-unit"><input type="range"><input type="text" inputmode="decimal" class="wgbx-num" placeholder="${esc(inum || '')}">${units.length > 1 ? `<select>${units.map(u => `<option value="${u}">${u || '—'}</option>`).join('')}</select>` : `<span class="wgbx-u1">${units[0]}</span>`}</div>`);
        const rng = $('input[type=range]', box), inp = $('.wgbx-num', box), us = $('select', box);
        const range = u => u === units[0] ? [f.min != null ? f.min : 0, f.max != null ? f.max : 200, f.step || 1] : ({ '%': [0, 100, 1], vw: [0, 100, 1], vh: [0, 100, 1], em: [0, 8, 0.05], rem: [0, 8, 0.05], ch: [0, 120, 1], '': [0, 3, 0.05], px: [0, 400, 1] })[u] || [0, 100, 1];
        const paintRange = () => { const [mi, ma, st] = range(unit); rng.min = mi; rng.max = ma; rng.step = st; rng.value = isEmpty(num) ? (isEmpty(inum) ? mi : inum) : num; rng.classList.toggle('dim', isEmpty(num)); };
        inp.value = num; if (us) us.value = unit;
        paintRange();
        const out = () => isEmpty(num) ? '' : (/^-?[\d.]+$/.test(num) ? num + unit : num);
        inp.addEventListener('input', () => { num = inp.value.trim(); paintRange(); set(out()); });
        inp.addEventListener('keydown', e => {
          if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
          e.preventDefault();
          const st = (e.shiftKey ? 10 : 1) * (range(unit)[2] < 1 ? range(unit)[2] * 2 : 1);
          num = String(round2((parseFloat(num || inum || 0) || 0) + (e.key === 'ArrowUp' ? st : -st)));
          inp.value = num; paintRange(); set(out());
        });
        rng.addEventListener('input', () => { num = rng.value; inp.value = num; rng.classList.remove('dim'); set(out()); });
        if (us) us.addEventListener('change', () => { unit = us.value; paintRange(); set(out()); });
        ctl.appendChild(box); break;
      }
      case 'box': {
        const v = isBox(cur) ? cur : {};
        const iv = isBox(inh) ? inh : {};
        const b = el(`<div class="wgbx-box">${['t', 'r', 'b', 'l'].map(s => `<label><input type="text" inputmode="decimal" data-s="${s}" placeholder="${esc(iv[s] || '')}"><span>${{ t: 'Top', r: 'Right', b: 'Bottom', l: 'Left' }[s]}</span></label>`).join('')}<button type="button" class="wgbx-link${state.boxLink ? ' on' : ''}" title="Link all sides">${svg('link', 13)}</button></div>`);
        $$('input', b).forEach(i => { i.value = isEmpty(v[i.dataset.s]) ? '' : v[i.dataset.s]; });
        const read = () => { const o = { u: 'px' }; $$('input', b).forEach(i => { o[i.dataset.s] = i.value.trim(); }); return o; };
        b.addEventListener('input', e => {
          const i = e.target; if (!i.dataset.s) return;
          if (state.boxLink) $$('input', b).forEach(x => { x.value = i.value; });
          set(read());
        });
        b.addEventListener('keydown', e => {
          const i = e.target; if (!i.dataset || !i.dataset.s || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
          e.preventDefault();
          const nv = String((parseFloat(i.value || i.placeholder || 0) || 0) + (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 10 : 1));
          (state.boxLink ? $$('input', b) : [i]).forEach(x => { x.value = nv; });
          set(read());
        });
        $('.wgbx-link', b).addEventListener('click', e => { state.boxLink = !state.boxLink; e.currentTarget.classList.toggle('on', state.boxLink); });
        ctl.appendChild(b); break;
      }
      case 'image': {
        const b = el(`<div class="wgbx-img"><div class="wgbx-img-prev">${cur ? `<img src="${esc(safeUrl(cur))}" alt="">` : `<span>${svg('image', 22)}</span>`}</div><div class="wgbx-img-row"><input type="text" placeholder="Image URL"><button type="button" class="wgbx-btn sm">${svg('upload', 13)} ${window.wp && window.wp.media ? 'Media' : 'Upload'}</button></div></div>`);
        const i = $('input', b), prev = $('.wgbx-img-prev', b);
        i.value = cur || '';
        const apply = (u, alt) => { i.value = u; prev.innerHTML = u ? `<img src="${esc(safeUrl(u))}" alt="">` : `<span>${svg('image', 22)}</span>`; set(u); if (alt && f.k === 'src' && isEmpty(n.s.alt)) { n.s.alt = alt; renderCanvas(); } };
        i.addEventListener('change', () => apply(i.value.trim()));
        $('button', b).addEventListener('click', () => pickMedia(false, list => list[0] && apply(list[0].url, list[0].alt)));
        prev.addEventListener('click', () => pickMedia(false, list => list[0] && apply(list[0].url, list[0].alt)));
        ctl.appendChild(b); break;
      }
      case 'gallery': {
        const b = el(`<div class="wgbx-gal"><textarea rows="5" spellcheck="false" placeholder="One image URL per line"></textarea><button type="button" class="wgbx-btn sm">${svg('plus', 13)} Add images</button></div>`);
        const t = $('textarea', b); t.value = cur || '';
        t.addEventListener('input', () => set(t.value));
        $('button', b).addEventListener('click', () => pickMedia(true, list => { t.value = (t.value.trim() ? t.value.trim() + '\n' : '') + list.map(x => x.url).join('\n'); set(t.value); }));
        ctl.appendChild(b); break;
      }
      case 'icon': {
        // Simple line icons first, then the full library (1,900+ solid, regular and brand icons) on demand.
        const w = el(`<div class="wgbx-iconpick"><div class="wgbx-ip-bar"><input type="search" placeholder="Search icons, e.g. phone, star, facebook"><div class="wgbx-ip-tabs"><button type="button" data-tab="line" class="on">Line</button><button type="button" data-tab="lib">Library</button></div></div><div class="wgbx-icons"></div><p class="wgbx-ip-note" hidden></p></div>`);
        const g = $('.wgbx-icons', w), q = $('input', w), note = $('.wgbx-ip-note', w);
        let picked = cur, tab = isFaName(cur) ? 'lib' : 'line';
        const btn = ic => `<button type="button" data-ic="${esc(ic)}" title="${esc(ic.replace(/^fa[srb]-/, '').replace(/-/g, ' '))}" class="${picked === ic ? 'on' : ''}">${svg(ic, 17)}</button>`;
        const draw = () => {
          $$('[data-tab]', w).forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
          const term = q.value.trim().toLowerCase();
          note.hidden = true;
          if (tab === 'line') { g.innerHTML = CICONS.filter(ic => !isFaName(ic) && (!term || ic.toLowerCase().includes(term))).map(btn).join(''); return; }
          g.innerHTML = '<span class="wgbx-ip-wait">Loading icons…</span>';
          loadFa().then(lib => {
            if (tab !== 'lib') return;
            const hits = faSearch(lib, term, 140);
            if (picked && isFaName(picked) && !hits.includes(picked)) hits.unshift(picked);
            hits.forEach(n => faRegister(lib, n));
            g.innerHTML = hits.map(btn).join('');
            if (!hits.length) { note.hidden = false; note.textContent = 'No icons match that word.'; }
            else if (!term) { note.hidden = false; note.textContent = 'Type to search all ' + faCount(lib) + ' icons.'; }
          }).catch(() => { g.innerHTML = ''; note.hidden = false; note.textContent = 'The icon library could not load. Check your connection and try again.'; });
        };
        w.addEventListener('click', e => {
          const t = e.target.closest('[data-tab]');
          if (t) { tab = t.dataset.tab; draw(); return; }
          const b = e.target.closest('[data-ic]'); if (!b) return;
          $$('[data-ic]', g).forEach(x => x.classList.toggle('on', x === b));
          const ic = b.dataset.ic;
          if (isFaName(ic) && FA_LIB) faRegister(FA_LIB, ic, true);
          picked = ic; set(ic);
        });
        q.addEventListener('input', debounce(draw, 160));
        draw();
        ctl.appendChild(w); break;
      }
      case 'rich': {
        const b = el(`<div class="wgbx-rich-w"><div class="wgbx-rich-tb"><button type="button" data-cmd="bold"><b>B</b></button><button type="button" data-cmd="italic"><i>I</i></button><button type="button" data-cmd="underline"><u>U</u></button><button type="button" data-cmd="link">${svg('link', 13)}</button><button type="button" data-cmd="insertUnorderedList">${svg('list', 13)}</button><button type="button" data-cmd="formatBlock:h3">H3</button><button type="button" data-cmd="formatBlock:p">¶</button><button type="button" data-cmd="html" class="wgbx-rich-html">HTML</button></div><div class="wgbx-rich-link" hidden><input type="text" placeholder="https://  (Enter to apply)"><button type="button" class="wgbx-btn sm pri">Apply</button></div><div class="wgbx-rich" contenteditable="true"></div><textarea class="wgbx-rich-src" spellcheck="false" hidden></textarea></div>`);
        const ed = $('.wgbx-rich', b), src = $('.wgbx-rich-src', b), lk = $('.wgbx-rich-link', b), lki = $('input', lk);
        let savedRange = null;
        const applyLink = () => { const u = safeUrl(lki.value.trim()); lk.hidden = true; ed.focus(); const sel = getSelection(); if (savedRange) { sel.removeAllRanges(); sel.addRange(savedRange); } if (u) document.execCommand('createLink', false, u); set(ed.innerHTML); };
        lki.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); applyLink(); } if (e.key === 'Escape') { e.stopPropagation(); lk.hidden = true; } });
        $('button', lk).addEventListener('click', applyLink);
        ed.innerHTML = cur || '';
        ed.addEventListener('input', () => set(ed.innerHTML));
        ed.addEventListener('paste', e => pasteClean(e, true));
        src.addEventListener('input', () => { ed.innerHTML = src.value; set(src.value); });
        $('.wgbx-rich-tb', b).addEventListener('mousedown', e => e.preventDefault());
        $('.wgbx-rich-tb', b).addEventListener('click', e => {
          const btn = e.target.closest('[data-cmd]'); if (!btn) return;
          const cmd = btn.dataset.cmd;
          if (cmd === 'html') { const on = src.hidden; src.hidden = !on; ed.hidden = on; btn.classList.toggle('on', on); if (on) src.value = ed.innerHTML; return; }
          ed.focus();
          if (cmd === 'link') { const sel = getSelection(); savedRange = sel.rangeCount && ed.contains(sel.anchorNode) ? sel.getRangeAt(0).cloneRange() : null; lk.hidden = false; lki.value = ''; setTimeout(() => lki.focus(), 0); return; }
          else if (cmd.startsWith('formatBlock:')) document.execCommand('formatBlock', false, cmd.split(':')[1]);
          else document.execCommand(cmd);
          set(ed.innerHTML);
        });
        ctl.appendChild(b); break;
      }
      case 'repeater': {
        const items = clone(cur || []);
        const b = el(`<div class="wgbx-rep"></div>`);
        const add = el(`<button type="button" class="wgbx-btn sm wgbx-rep-add">${svg('plus', 13)} ${esc(f.addLabel || 'Add item')}</button>`);
        b.appendChild(add);
        items.forEach((it, i) => {
          const openK = n.id + ':' + key + ':' + i;
          const open = state.repOpen[openK] !== undefined ? state.repOpen[openK] : items.length === 1;
          const row = el(`<div class="wgbx-rep-i${open ? ' open' : ''}"><div class="wgbx-rep-h"><span class="wgbx-rep-grip" title="Drag to reorder">${svg('grip', 14)}</span><span class="wgbx-rep-t">${esc(repTitle(f, it, i))}</span><button type="button" data-ra="up" title="Move up">${svg('arrowUp', 12)}</button><button type="button" data-ra="down" title="Move down">${svg('arrowDown', 12)}</button><button type="button" data-ra="dup" title="Duplicate">${svg('copy', 12)}</button><button type="button" data-ra="del" title="Remove">${svg('trash', 12)}</button></div><div class="wgbx-rep-b"></div></div>`);
          const rb = $('.wgbx-rep-b', row);
          row.dataset.i = i;
          const conds = [];
          const showSubs = () => conds.forEach(([sw, sf]) => { sw.hidden = !sf.show(items[i]); });
          f.sub.forEach(sf => {
            const sw = el(`<div class="wgbx-sub"><label>${esc(sf.l)}</label>${sf.h ? `<div class="wgbx-help">${sf.h}</div>` : ''}</div>`);
            if (typeof sf.show === 'function') conds.push([sw, sf]);
            let ctrl;
            let inputEl;
            if (sf.t === 'select' || sf.t === 'icon') {
              const opts = sf.t === 'icon' ? [['', 'No icon']].concat(CICONS.map(ic => [ic, ic.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase())])) : sf.o;
              ctrl = el(`<select>${opts.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join('')}</select>`); ctrl.value = it[sf.k] != null && it[sf.k] !== '' ? it[sf.k] : opts[0][0];
              if (sf.t === 'icon') { const wrap = el(`<div class="wgbx-sub-icon"><span class="wgbx-sub-ic"></span></div>`); const pv = () => { $('.wgbx-sub-ic', wrap).innerHTML = ctrl.value ? svg(ctrl.value, 16) : ''; }; wrap.appendChild(ctrl); ctrl.addEventListener('change', pv); pv(); inputEl = ctrl; ctrl = wrap; }
            }
            else if (sf.t === 'toggle') { ctrl = el(`<label class="wgbx-switch"><input type="checkbox"><i></i></label>`); $('input', ctrl).checked = !!it[sf.k]; }
            else if (sf.t === 'textarea') { ctrl = el(`<textarea rows="3"></textarea>`); ctrl.value = it[sf.k] || ''; }
            else if (sf.t === 'image') {
              ctrl = el(`<div class="wgbx-sub-img"><input type="text" placeholder="https://"><button type="button" class="wgbx-btn sm">${svg('image', 13)} Choose</button></div>`);
              inputEl = $('input', ctrl); inputEl.value = it[sf.k] || '';
              $('button', ctrl).addEventListener('click', () => pickMedia(false, list => { if (list && list[0]) { inputEl.value = list[0].url; inputEl.dispatchEvent(new Event('input')); } }));
            }
            else if (sf.t === 'color') {
              ctrl = el(`<div class="wgbx-sub-col"><input type="color"><input type="text" placeholder="${esc(sf.ph || 'Default')}"></div>`);
              const pick = $('input[type=color]', ctrl); inputEl = $('input[type=text]', ctrl); inputEl.value = it[sf.k] || '';
              if (/^#[0-9a-f]{6}$/i.test(inputEl.value)) pick.value = inputEl.value;
              pick.addEventListener('input', () => { inputEl.value = pick.value; inputEl.dispatchEvent(new Event('input')); });
            }
            else if (sf.t === 'number') { ctrl = el(`<input type="number" step="${esc(sf.step || 'any')}"${sf.min != null ? ` min="${sf.min}"` : ''}${sf.max != null ? ` max="${sf.max}"` : ''} placeholder="${esc(sf.ph || '')}">`); ctrl.value = it[sf.k] != null ? it[sf.k] : ''; }
            else { ctrl = el(`<input type="text" placeholder="${esc(sf.ph || '')}">`); ctrl.value = it[sf.k] || ''; }
            inputEl = inputEl || (sf.t === 'toggle' ? $('input', ctrl) : ctrl);
            inputEl.dataset.rep = i + '.' + sf.k;
            inputEl.addEventListener(sf.t === 'select' || sf.t === 'icon' || sf.t === 'toggle' ? 'change' : 'input', () => {
              items[i][sf.k] = sf.t === 'toggle' ? inputEl.checked : inputEl.value;
              $('.wgbx-rep-t', row).textContent = repTitle(f, items[i], i);
              showSubs();
              set(clone(items));
            });
            const hl = $('.wgbx-help', sw); if (hl) sw.insertBefore(ctrl, hl); else sw.appendChild(ctrl);
            rb.appendChild(sw);
          });
          showSubs();
          $('.wgbx-rep-grip', row).addEventListener('pointerdown', e => {
            if (e.button !== 0) return;
            e.preventDefault(); e.stopPropagation();
            // Listen on the document: moving the row in the DOM would drop pointer capture on the handle.
            const grip = document;
            row.classList.add('is-dragging'); b.classList.add('is-sorting');
            let moved = false, lastY = e.clientY, raf = 0;
            let sc = b.parentElement; while (sc && sc !== document.body && !/(auto|scroll)/.test(getComputedStyle(sc).overflowY)) sc = sc.parentElement;
            const edge = () => { // Scroll the panel while holding an item near its top or bottom edge.
              raf = 0; if (!sc || sc === document.body) return;
              const r = sc.getBoundingClientRect(), d = lastY < r.top + 40 ? -10 : lastY > r.bottom - 40 ? 10 : 0;
              if (d) { sc.scrollTop += d; place(lastY); raf = requestAnimationFrame(edge); }
            };
            const place = y => {
              const rows = $$('.wgbx-rep-i', b).filter(r => r !== row);
              let before = null;
              for (const r of rows) { const rc = r.getBoundingClientRect(); if (y < rc.top + rc.height / 2) { before = r; break; } }
              const ref = before || add;
              if (row.nextElementSibling !== ref) { b.insertBefore(row, ref); moved = true; }
            };
            const mv = ev => {
              lastY = ev.clientY; place(lastY);
              if (!raf) raf = requestAnimationFrame(edge);
            };
            const up = () => {
              grip.removeEventListener('pointermove', mv); grip.removeEventListener('pointerup', up); grip.removeEventListener('pointercancel', up);
              if (raf) cancelAnimationFrame(raf);
              row.classList.remove('is-dragging'); b.classList.remove('is-sorting');
              if (!moved) return;
              const order = $$('.wgbx-rep-i', b).map(r => +r.dataset.i);
              const open = order.map(k => state.repOpen[n.id + ':' + key + ':' + k]);
              open.forEach((o, k) => { state.repOpen[n.id + ':' + key + ':' + k] = o; });
              set(clone(order.map(k => items[k]))); renderPanel();
            };
            grip.addEventListener('pointermove', mv); grip.addEventListener('pointerup', up); grip.addEventListener('pointercancel', up);
          });
          $('.wgbx-rep-h', row).addEventListener('click', e => {
            if (e.target.closest('.wgbx-rep-grip')) return;
            const a = e.target.closest('[data-ra]');
            if (!a) { row.classList.toggle('open'); state.repOpen[openK] = row.classList.contains('open'); return; }
            const op = a.dataset.ra;
            if (op === 'del') items.splice(i, 1);
            if (op === 'dup') items.splice(i + 1, 0, clone(it));
            if (op === 'up' && i > 0) items.splice(i - 1, 0, items.splice(i, 1)[0]);
            if (op === 'down' && i < items.length - 1) items.splice(i + 1, 0, items.splice(i, 1)[0]);
            set(clone(items)); renderPanel();
          });
          b.insertBefore(row, add);
        });
        add.addEventListener('click', () => { items.push(clone(f.add)); state.repOpen[n.id + ':' + key + ':' + (items.length - 1)] = true; set(clone(items)); renderPanel(); });
        ctl.appendChild(b); break;
      }
      case 'layout': {
        const g = el(`<div class="wgbx-layouts">${LAYOUTS.map((ws, i) => `<button type="button" data-li="${i}" title="${ws.map(x => Math.round(x) + '%').join(' / ')}">${layoutIcon(ws)}</button>`).join('')}</div>`);
        const curW = (n.cols || []).map(c => Math.round(+c.w)).join(',');
        $$('button', g).forEach(bt => { bt.classList.toggle('on', LAYOUTS[+bt.dataset.li].map(x => Math.round(x)).join(',') === curW); });
        g.addEventListener('click', e => { const bt = e.target.closest('[data-li]'); if (!bt) return; setLayout(n, LAYOUTS[+bt.dataset.li]); commit(); renderCanvas(); renderPanel(); });
        ctl.appendChild(g);
        w.querySelector('.wgbx-reset').remove();
        break;
      }
    }
    if (f.help) ctl.appendChild(el(`<div class="wgbx-help">${f.help}</div>`));
    return w;
  }

  function repTitle(f, it, i) {
    const t = typeof f.title === 'function' ? f.title(it, i) : it[f.title];
    return String(t || 'Item ' + (i + 1)).replace(/<[^>]+>/g, '');
  }

  const LAYOUTS = [[100], [50, 50], [33.33, 33.33, 33.34], [25, 25, 25, 25], [33.33, 66.67], [66.67, 33.33], [25, 75], [75, 25], [25, 50, 25], [20, 20, 20, 20, 20], [40, 60], [60, 40]];
  const layoutIcon = ws => `<span class="wgbx-lay">${ws.map(w => `<i style="flex:${w}"></i>`).join('')}</span>`;
  // Grid panel: columns for each screen size, gutter and column alignment, like the row menu of other builders.
  const GUTTERS = [['0px', 'None'], ['16px', 'Narrow'], ['32px', 'Normal'], ['64px', 'Wide']];
  const CALIGN = [['stretch', 'Equal height'], ['flex-start', 'Top'], ['center', 'Middle'], ['flex-end', 'Bottom']];
  const perIcon = k => `<span class="wgbx-lay wgbx-lay-wrap">${(k === 1 ? [100] : k === 2 ? [50, 50, 50, 50] : [33, 33, 33, 33, 33, 33]).map(w => `<i style="flex:0 0 calc(${w}% - 3px)"></i>`).join('')}</span>`;
  function gridPop(anchor, id, tab) {
    const f = find(id); if (!f) return;
    const n = f.node;
    tab = tab || (state.device === 'desktop' ? 'desktop' : state.device);
    const sfx = tab === 'desktop' ? '' : '_' + tab;
    const cols = (n.cols || []).length;
    const curW = (n.cols || []).map(c => Math.round(+c.w)).join(',');
    let body = '';
    if (tab === 'desktop') {
      body = `<div class="wgbx-layouts">${LAYOUTS.map((ws, i) => `<button type="button" data-g="lay:${i}" class="${ws.map(x => Math.round(x)).join(',') === curW ? 'on' : ''}" title="${ws.map(x => Math.round(x) + '%').join(' / ')}">${layoutIcon(ws)}</button>`).join('')}</div>`;
    } else {
      const key = tab === 'tablet' ? 'gridT' : 'gridM';
      const cur = val(n, key) || 'auto';
      const opts = [['auto', 'Auto', `<span class="wgbx-g-auto">A</span>`], ['same', 'As on computers', layoutIcon((n.cols || []).map(c => +c.w || 1))], ['1', '1 per line', perIcon(1)]];
      if (cols >= 2) opts.push(['2', '2 per line', perIcon(2)]);
      if (cols >= 3) opts.push(['3', '3 per line', perIcon(3)]);
      const auto = gridPerLine(Object.assign({}, n, { s: Object.assign({}, n.s, { [key]: '' }) }), tab);
      body = `<div class="wgbx-gper">${opts.map(o => `<button type="button" data-g="per:${o[0]}" class="${cur === o[0] ? 'on' : ''}" title="${o[1]}">${o[2]}<span>${o[1]}</span></button>`).join('')}</div><p class="wgbx-g-note">Auto ${auto === '1' ? 'puts one column per line here' : 'keeps the columns side by side here'}, following <b>Stack columns on</b> in the row settings.</p>`;
    }
    const gap = val(n, 'gap' + sfx), ca = val(n, 'colsAlign' + sfx) || (tab === 'desktop' ? 'stretch' : val(n, 'colsAlign') || 'stretch');
    const seg = (name, list, cur) => `<div class="wgbx-g-row"><span>${name}</span><div class="wgbx-seg">${list.map(o => `<button type="button" data-g="${name === 'Gutter' ? 'gap' : 'ca'}:${o[0]}" class="${cur === o[0] ? 'on' : ''}">${o[1]}</button>`).join('')}</div></div>`;
    const html = `<div class="wgbx-pop-t">Grid${n.t === 'subrow' ? ' · subrow' : ''}</div>
      <div class="wgbx-gtabs">${DEVS.map(d => `<button type="button" data-g="tab:${d}" class="${d === tab ? 'on' : ''}">${svg(DEV_ICON[d], 13)} ${d === 'desktop' ? 'Computer' : d === 'tablet' ? 'Tablet' : 'Phone'}</button>`).join('')}</div>
      ${body}
      ${seg('Gutter', GUTTERS, gap)}
      ${seg('Columns', CALIGN, ca)}
      ${tab !== 'desktop' ? `<label class="wgbx-g-chk"><input type="checkbox" data-g="rev"${val(n, 'reverse') ? ' checked' : ''}> Reverse the order when one per line</label>` : `<label class="wgbx-g-chk"><input type="checkbox" data-g="revd"${val(n, 'reverseD') ? ' checked' : ''}> Reverse the order</label>`}`;
    const keep = pop && pop._grid === id;
    if (!keep) openPop(anchor, html, () => {}, 'wgbx-gridpop');
    else pop.innerHTML = html;
    pop._grid = id;
    if (!pop._wired) {
      pop._wired = true;
      pop.addEventListener('click', e => {
        const b = e.target.closest('[data-g]'); if (!b || b.tagName === 'INPUT') return;
        const [what, v] = b.dataset.g.split(':');
        const node = find(pop._grid) && find(pop._grid).node; if (!node) return;
        const t = pop._tab || tab, sf = t === 'desktop' ? '' : '_' + t;
        if (what === 'tab') { pop._tab = v; gridPop(anchor, pop._grid, v); return; }
        if (what === 'lay') { setLayout(node, LAYOUTS[+v]); commit(); renderCanvas(); }
        if (what === 'per') { setVal(node, t === 'tablet' ? 'gridT' : 'gridM', v === 'auto' ? '' : v, true); }
        if (what === 'gap') { setVal(node, 'gap' + sf, v, true); }
        if (what === 'ca') { setVal(node, 'colsAlign' + sf, v === 'stretch' && t === 'desktop' ? '' : v, true); }
        if (state.sel === pop._grid) renderPanel();
        gridPop(anchor, pop._grid, t);
      });
      pop.addEventListener('change', e => {
        if (e.target.dataset.g === 'rev' || e.target.dataset.g === 'revd') { const node = find(pop._grid).node; setVal(node, e.target.dataset.g === 'revd' ? 'reverseD' : 'reverse', e.target.checked ? 1 : '', true); if (state.sel === pop._grid) renderPanel(); }
      });
    }
    pop._tab = tab;
  }

  // The row's ⋯ menu.
  function rowMenu(anchor, id) {
    const f = find(id); if (!f) return;
    const n = f.node;
    const hid = d => !!val(n, d === 'desktop' ? 'hideDesktop' : d === 'tablet' ? 'hideTablet' : 'hideMobile');
    const it = (k, ic, label, extra = '') => `<button type="button" class="wgbx-mi${extra}" data-pv="${k}">${svg(ic, 14)}<span>${label}</span></button>`;
    const html = `<div class="wgbx-menu">
      ${it('copy', 'clipboard', 'Copy row')}${it('paste', 'clipboard', 'Paste below')}
      ${it('copystyle', 'droplet', 'Copy style')}${it('pastestyle', 'droplet', 'Paste style')}
      <hr>${it('up', 'arrow-up', 'Move up', f.index === 0 ? ' is-off' : '')}${it('down', 'arrow-down', 'Move down', f.index === f.list.length - 1 ? ' is-off' : '')}
      <hr><div class="wgbx-mi-t">Show on</div><div class="wgbx-vis">${DEVS.map(d => `<button type="button" data-pv="vis:${d}" class="${hid(d) ? '' : 'on'}" title="${hid(d) ? 'Hidden' : 'Shown'} on ${d}">${svg(DEV_ICON[d], 14)}</button>`).join('')}</div>
      <hr>${it('export', 'download', 'Export row')}${it('import', 'upload', 'Import row(s) below')}${it('saveblock', 'bookmark', 'Save to My Blocks')}
      <hr>${it('del', 'trash', 'Delete row', ' danger')}</div>`;
    openPop(anchor, html, v => {
      const g = find(id); if (!g) return;
      if (v === 'copy') copyNode(id);
      else if (v === 'paste') { state.sel = id; pasteNode(); }
      else if (v === 'copystyle') copyStyle(g.node);
      else if (v === 'pastestyle') pasteStyle(g.node);
      else if (v === 'up' || v === 'down') {
        const to = g.index + (v === 'up' ? -1 : 1);
        if (to < 0 || to >= g.list.length) return;
        g.list.splice(to, 0, g.list.splice(g.index, 1)[0]);
        commit(); renderCanvas(); select(id, { scroll: true });
      } else if (v.indexOf('vis:') === 0) {
        const d = v.slice(4), k = d === 'desktop' ? 'hideDesktop' : d === 'tablet' ? 'hideTablet' : 'hideMobile';
        setVal(g.node, k, val(g.node, k) ? '' : 1, true);
        toast(`Row ${val(g.node, k) ? 'hidden' : 'shown'} on ${d === 'desktop' ? 'computers' : d === 'tablet' ? 'tablets' : 'phones'}`);
        if (state.sel === id) renderPanel();
      } else if (v === 'export') {
        const json = JSON.stringify({ webgrade: 1, rows: [g.node] }, null, 2);
        const m = modal('Export row', `<p class="wgbx-mnote">Copy this and use Import on any page or site with Webgrade.</p><textarea class="wgbx-json" readonly>${esc(json)}</textarea>`, [{ label: 'Copy', primary: true, fn: async () => { try { await navigator.clipboard.writeText(json); toast('Row copied to the clipboard'); } catch (e) { $('textarea', m.el).select(); toast('Select the text and press Ctrl/⌘ C', { type: 'warn' }); return false; } } }]);
      } else if (v === 'import') {
        const m = modal('Import row', `<p class="wgbx-mnote">Paste an exported row or layout. It goes below this row.</p><textarea class="wgbx-json" placeholder='{"webgrade":1,"rows":[…]}'></textarea>`, [{ label: 'Import', primary: true, fn: mm => {
          let d; try { d = JSON.parse($('textarea', mm.el).value); } catch (e) { toast('That isn’t a Webgrade export', { type: 'warn' }); return false; }
          const rows = Array.isArray(d) ? d : (d && Array.isArray(d.rows) ? d.rows : (d && d.k === 'row' ? [d] : null));
          if (!rows || !rows.length || rows.some(r => !r || r.k !== 'row')) { toast('No rows found in that text', { type: 'warn' }); return false; }
          state.sel = id; insertRows(rows.map(r => reId(clone(r)))); toast(rows.length > 1 ? rows.length + ' rows imported' : 'Row imported');
        } }]);
      } else if (v === 'saveblock') saveToLibrary(id);
      else if (v === 'del') del(id);
    }, 'wgbx-rowmenu');
  }

  function layoutPop(anchor, id) {
    const f = find(id); if (!f) return;
    openPop(anchor, `<div class="wgbx-pop-t">Column layout</div><div class="wgbx-layouts">${LAYOUTS.map((ws, i) => `<button type="button" data-pv="${i}">${layoutIcon(ws)}</button>`).join('')}</div>`, v => { setLayout(f.node, LAYOUTS[+v]); commit(); renderCanvas(); if (state.sel === id) renderPanel(); });
  }

  // WordPress's own dialogs (media library, link box) go above every builder layer, and the builder's
  // outlines, handles and text toolbar step aside while one is open. Added here rather than in
  // editor.css because that file's rules are all scoped to the builder's own elements.
  function dialogStyles() {
    if (document.getElementById('wgbx-dialog-css')) return;
    const st = document.createElement('style');
    st.id = 'wgbx-dialog-css';
    st.textContent = '.media-modal,#wp-link-wrap{z-index:2147483643!important}.media-modal-backdrop,#wp-link-backdrop{z-index:2147483642!important}body.modal-open #wgbx-overlay,body.modal-open .wgbx-fmt,body.modal-open .wgbx-pop,body.wgbx-dialog #wgbx-overlay,body.wgbx-dialog .wgbx-fmt,body.wgbx-dialog .wgbx-pop{visibility:hidden!important}';
    document.head.appendChild(st);
  }

  let openFrame = null;
  function pickMedia(multiple, cb) {
    if (window.wp && window.wp.media) {
      dialogStyles();
      const fr = window.wp.media({ title: multiple ? 'Select images' : 'Select an image', multiple: multiple ? 'add' : false, library: { type: 'image' }, button: { text: multiple ? 'Add images' : 'Use image' } });
      let picked = false;
      const pick = () => {
        if (picked) return;
        const sel = fr.state().get('selection').toJSON();
        if (!sel.length) return;
        picked = true;
        fr.close();
        cb(sel.map(a => ({ url: a.sizes && a.sizes.large ? a.sizes.large.url : a.url, alt: a.alt || '' })));
      };
      fr.on('select', pick);
      // Always start on the library (WordPress otherwise reopens on the last tab used, often Upload).
      fr.on('open', () => {
        document.body.classList.add('wgbx-dialog');
        openFrame = fr;
        if (fr.content && fr.content.mode && fr.content.mode() !== 'browse') fr.content.mode('browse');
        // A double-click on an image picks it straight away (single-image fields).
        if (!multiple) document.addEventListener('dblclick', onDbl, true);
      });
      const onDbl = e => {
        const li = e.target.closest && e.target.closest('.media-modal .attachment');
        if (!li) return;
        // The second click of a double-click can deselect the image, so choose it by its ID.
        const id = li.getAttribute('data-id');
        setTimeout(() => {
          if (id && window.wp.media.attachment) fr.state().get('selection').reset([window.wp.media.attachment(id)]);
          pick();
        }, 0);
      };
      fr.on('close', () => { openFrame = null; document.removeEventListener('dblclick', onDbl, true); document.body.classList.remove('wgbx-dialog'); setTimeout(() => { try { fr.detach(); } catch (e) {} }, 0); });
      fr.open(); return;
    }
    const inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'image/*'; inp.multiple = !!multiple;
    inp.onchange = () => Promise.all(Array.from(inp.files).map(file => new Promise(res => { const r = new FileReader(); r.onload = () => res({ url: r.result, alt: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ') }); r.readAsDataURL(file); }))).then(cb);
    inp.click();
  }

  // Inline editing on the canvas
  const ALLOWED = { P: 'p', BR: 'br', STRONG: 'strong', B: 'strong', EM: 'em', I: 'em', U: 'u', A: 'a', UL: 'ul', OL: 'ol', LI: 'li', H2: 'h2', H3: 'h3', H4: 'h4', BLOCKQUOTE: 'blockquote', CODE: 'code', S: 's', SUB: 'sub', SUP: 'sup', MARK: 'mark' };
  const DROP = /^(SCRIPT|STYLE|META|LINK|HEAD|TITLE|IFRAME|OBJECT|EMBED|NOSCRIPT|TEMPLATE|SVG|MATH|FORM|INPUT|BUTTON|SELECT|TEXTAREA)$/;
  function cleanHtml(html) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const walkN = node => Array.from(node.childNodes).map(c => {
      if (c.nodeType === 3) return esc(c.nodeValue);
      if (c.nodeType !== 1 || DROP.test(c.nodeName)) return '';
      const inner = walkN(c);
      const t = ALLOWED[c.nodeName];
      if (!t) return /^(DIV|SECTION|ARTICLE|H1|H5|H6|TR)$/.test(c.nodeName) ? `<p>${inner}</p>` : inner;
      if (t === 'br') return '<br>';
      if (t === 'a') { const h = safeUrl(c.getAttribute('href')); return h ? `<a href="${esc(h)}">${inner}</a>` : inner; }
      return `<${t}>${inner}</${t}>`;
    }).join('');
    return walkN(doc.body).replace(/<p>\s*<\/p>/g, '');
  }
  function pasteClean(e, rich) {
    e.preventDefault();
    const cd = e.clipboardData;
    const h = cd.getData('text/html');
    if (rich && h) document.execCommand('insertHTML', false, cleanHtml(h));
    else document.execCommand('insertText', false, cd.getData('text/plain'));
  }
  function bindCanvas() {
    root.addEventListener('click', e => {
      if (e.target.closest('a')) e.preventDefault();
      if (e.target.closest('summary') && e.target.closest('[data-fb]')) e.preventDefault();
      if (state.preview) return;
      const em = e.target.closest('[data-empty]');
      if (em) { if (em.dataset.empty === 'tpl') templatesModal(); else { insertRows([newRow()]); } return; }
      const ar = e.target.closest('[data-addrow]');
      if (ar) { openPop(ar, `<div class="wgbx-pop-t">Add a row</div><div class="wgbx-layouts">${LAYOUTS.map((ws, i) => `<button type="button" data-pv="${i}">${layoutIcon(ws)}</button>`).join('')}</div>`, v => { state.sel = null; insertRows([newRow(LAYOUTS[+v])]); }); return; }
      const hit = e.target.closest('[data-fid]');
      if (hit) select(hit.dataset.fid);
      const rich = e.target.closest('[data-fb-rich]');
      if (rich) {
        const a = e.target.closest('a');
        const img = e.target.closest('img');
        if (a && rich.contains(a)) linkPop(a, rich);
        else if (img && rich.contains(img)) imagePop(img, rich);
      }
    });
    root.addEventListener('dblclick', e => { const hit = e.target.closest('.wgb-m[data-fid]'); if (hit && !e.target.closest('[data-fb]')) { state.tab = 'content'; select(hit.dataset.fid); } });
    root.addEventListener('input', e => {
      const ed = e.target.closest && e.target.closest('[data-fb]'); if (!ed) return;
      const mEl = ed.closest('.wgb-m'); const f = mEl && find(mEl.dataset.fid); if (!f) return;
      const path = ed.dataset.fb;
      // Text can never hold page structure. If any slipped in (a browser drag or a paste), take it out again.
      const stray = ed.querySelectorAll('[data-fid], .wgb-row, .wgb-col, .wgb-m, .wgbx, [class^="wgbx-"]');
      if (stray.length) stray.forEach(n => n.remove());
      const v = ed.hasAttribute('data-fb-rich') ? ed.innerHTML.replace(/^<br>$/, '') : ed.textContent;
      setPath(f.node, path, v);
      commit('inline:' + f.node.id + ':' + path);
      syncPanelField(f.node.id, path, v);
      scheduleReposition();
    });
    root.addEventListener('keydown', e => {
      const ed = e.target.closest && e.target.closest('[data-fb]'); if (!ed) return;
      if (e.key === 'Enter') {
        if (!ed.hasAttribute('data-fb-rich')) { e.preventDefault(); ed.blur(); }
        else if (ed.classList.contains('wgb-heading')) { e.preventDefault(); if (!e.shiftKey) ed.blur(); else document.execCommand('insertLineBreak'); }
      }
      if (e.key === ' ' && ed.closest('summary')) { e.preventDefault(); document.execCommand('insertText', false, ' '); }
    });
    root.addEventListener('paste', e => { const ed = e.target.closest && e.target.closest('[data-fb]'); if (ed) pasteClean(e, ed.hasAttribute('data-fb-rich')); });
    // The builder does its own drag and drop. The browser's (dragging selected text or the page into a text box) is switched off on the canvas.
    root.addEventListener('dragstart', e => e.preventDefault(), true);
    root.addEventListener('dragover', e => { e.preventDefault(); if (e.dataTransfer) e.dataTransfer.dropEffect = 'none'; }, true);
    root.addEventListener('drop', e => { e.preventDefault(); e.stopPropagation(); }, true);
  }
  // An HTML block, read like a page: every piece of wording, every link or button, every picture.
  const HV_SKIP = /^(style|script|noscript|template|iframe|svg|math|object|video|audio|canvas|select|textarea)$/i;
  const HV_INLINE = /^(a|strong|b|em|i|u|span|br|small|sup|sub|mark|code|s|del|ins|abbr|time|q|cite|kbd)$/i;
  const HV_NAMES = { H1: 'Main heading', H2: 'Heading', H3: 'Heading', H4: 'Heading', H5: 'Heading', H6: 'Heading', P: 'Paragraph', LI: 'List item', A: 'Button or link', BUTTON: 'Button', LABEL: 'Label', TD: 'Table cell', TH: 'Table heading', SUMMARY: 'Question', DT: 'Term', DD: 'Answer', BLOCKQUOTE: 'Quote', FIGCAPTION: 'Caption', CAPTION: 'Table title' };
  function hvPath(node, top) { const p = []; while (node && node !== top) { const par = node.parentNode; if (!par) break; p.unshift(Array.prototype.indexOf.call(par.childNodes, node)); node = par; } return p; }
  function hvFind(modId, path) {
    const live = root.querySelector(`.wgbe-${modId} .wgb-html-live`); if (!live) return null;
    let n = live; for (const i of path) { n = n && n.childNodes[i]; } return n || null;
  }
  function hvShow(modId, path) {
    let n = hvFind(modId, path); if (!n) return;
    if (n.nodeType === 3) n = n.parentElement;
    if (!n || !n.scrollIntoView) return;
    n.scrollIntoView({ block: 'center', behavior: 'smooth' });
    n.classList.add('wgbx-hv-flash'); setTimeout(() => n.classList.remove('wgbx-hv-flash'), 1400);
  }
  function htmlParts(list, code, node, onChange) {
    const tpl = document.createElement('template'); tpl.innerHTML = code;
    const top = tpl.content;
    const words = [], links = [], pics = [];
    const seenLinks = new Set();
    const isSvg = n => n.namespaceURI && n.namespaceURI !== 'http://www.w3.org/1999/xhtml';
    const inlineOnly = e => Array.prototype.every.call(e.querySelectorAll('*'), c => HV_INLINE.test(c.tagName) && !isSvg(c));
    const walk = par => {
      Array.prototype.forEach.call(par.childNodes, c => {
        if (c.nodeType === 3) { if (/\S/.test(c.nodeValue)) words.push({ text: c }); return; }
        if (c.nodeType !== 1 || isSvg(c) || HV_SKIP.test(c.tagName)) return;
        if (c.tagName === 'IMG') { pics.push(c); return; }
        // A row of buttons: each button on its own.
        const as = c.querySelectorAll('a');
        const outside = () => { let t = ''; c.childNodes.forEach(x => { if (!(x.nodeType === 1 && x.tagName === 'A')) t += x.textContent; }); return /\S/.test(t); };
        if (c.tagName !== 'A' && as.length > 1 && !outside()) { walk(c); return; }
        if (/\S/.test(c.textContent) && inlineOnly(c)) { words.push({ el: c }); c.querySelectorAll('a').forEach(a => seenLinks.add(a)); if (c.tagName === 'A') seenLinks.add(c); return; }
        walk(c);
      });
    };
    walk(top);
    top.querySelectorAll('a').forEach(a => { if (!seenLinks.has(a)) links.push(a); });
    top.querySelectorAll('img').forEach(i => { if (!pics.includes(i)) pics.push(i); });
    const save = () => onChange(tpl.innerHTML);
    const linkRow = a => {
      const r = el(`<div class="wgbx-hv-link"><span class="wgbx-hv-sub">Goes to</span><input type="text" placeholder="https://, /page/ or #section"><label><input type="checkbox"> New tab</label></div>`);
      const u = $('input[type=text]', r), nt = $('input[type=checkbox]', r);
      u.value = a.getAttribute('href') || ''; nt.checked = a.getAttribute('target') === '_blank';
      u.addEventListener('input', () => { a.setAttribute('href', safeUrl(u.value) || '#'); save(); });
      nt.addEventListener('change', () => { if (nt.checked) { a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener'); } else { a.removeAttribute('target'); if (a.getAttribute('rel') === 'noopener') a.removeAttribute('rel'); } save(); });
      return r;
    };
    const item = (label, path) => {
      const i = el(`<div class="wgbx-hv-i"><div class="wgbx-hv-l"><span>${esc(label)}</span><button type="button" class="wgbx-hv-find" title="Show it on the page">${svg('eye', 13)}</button></div></div>`);
      $('.wgbx-hv-find', i).addEventListener('click', () => hvShow(node.id, path));
      return i;
    };
    const out = document.createDocumentFragment();
    const head = t => out.appendChild(el(`<div class="wgbx-hv-h">${esc(t)}</div>`));
    if (words.length) head('Words');
    words.forEach(w => {
      const target = w.el || w.text;
      const path = hvPath(target, top);
      const name = w.el ? (HV_NAMES[w.el.tagName] || (w.el.closest('h1,h2,h3,h4') ? 'Heading' : 'Text')) : 'Text';
      const i = item(name, path);
      if (w.el && w.el.querySelector('*')) {
        // Keep bold, links and line breaks inside: a small rich box.
        const box = el('<div class="wgbx-hv-rich" contenteditable="true" spellcheck="true"></div>');
        box.innerHTML = w.el.innerHTML;
        box.addEventListener('input', () => { w.el.innerHTML = box.innerHTML; save(); });
        box.addEventListener('paste', e => pasteClean(e, false));
        box.addEventListener('focus', () => hvShow(node.id, path));
        i.appendChild(box);
      } else {
        const long = (target.textContent || '').length > 60;
        const inp = el(long ? '<textarea rows="3"></textarea>' : '<input type="text">');
        inp.value = target.textContent.replace(/\s+/g, ' ').trim();
        const lead = (target.textContent.match(/^\s*/) || [''])[0], tail = (target.textContent.match(/\s*$/) || [''])[0];
        inp.addEventListener('input', () => { if (w.el) w.el.textContent = inp.value; else w.text.nodeValue = lead + inp.value + tail; save(); });
        inp.addEventListener('focus', () => hvShow(node.id, path));
        i.appendChild(inp);
      }
      const as = w.el ? (w.el.tagName === 'A' ? [w.el] : Array.from(w.el.querySelectorAll('a'))) : [];
      as.forEach(a => i.appendChild(linkRow(a)));
      out.appendChild(i);
    });
    if (links.length) head('Other links');
    links.forEach(a => {
      const t = (a.textContent || '').replace(/\s+/g, ' ').trim() || (a.querySelector('img') ? 'Picture link' : 'Link');
      const i = item(t.length > 40 ? t.slice(0, 40) + '…' : t, hvPath(a, top));
      i.appendChild(linkRow(a)); out.appendChild(i);
    });
    if (pics.length) head('Pictures');
    pics.forEach(img => {
      const i = item('Picture', hvPath(img, top));
      const r = el(`<div class="wgbx-hv-pic"><img alt=""><div><button type="button" class="wgbx-btn sm">${svg('upload', 13)} ${window.wp && window.wp.media ? 'Choose from Media' : 'Change'}</button><input type="text" placeholder="Picture address"><input type="text" placeholder="Describe the picture (alt text)"></div></div>`);
      const [u, alt] = $$('input', r), prev = $('img', r);
      const show = () => { prev.src = safeUrl(img.getAttribute('src') || ''); };
      u.value = (img.getAttribute('src') || '').indexOf('data:') === 0 ? '' : (img.getAttribute('src') || ''); alt.value = img.getAttribute('alt') || ''; show();
      const setSrc = s => { img.setAttribute('src', s); img.removeAttribute('srcset'); img.removeAttribute('sizes'); show(); save(); };
      $('button', r).addEventListener('click', () => pickMedia(false, l => { if (l && l[0]) { u.value = l[0].url; if (l[0].alt && !alt.value) { alt.value = l[0].alt; img.setAttribute('alt', l[0].alt); } setSrc(l[0].url); } }));
      u.addEventListener('change', () => { const s = safeUrl(u.value.trim()); if (s) setSrc(s); });
      alt.addEventListener('input', () => { img.setAttribute('alt', alt.value); save(); });
      i.appendChild(r); out.appendChild(i);
    });
    if (!words.length && !links.length && !pics.length) out.appendChild(el('<p class="wgbx-hv-none">No words, links or pictures to change here. Use the code below.</p>'));
    list.innerHTML = ''; list.appendChild(out);
  }

  // Change a link (or a button made from one) inside text you can edit on the page.
  function linkPop(a, ed) {
    let url = a.getAttribute('href') || '';
    let newTab = a.getAttribute('target') === '_blank';
    const done = () => ed.dispatchEvent(new Event('input', { bubbles: true }));
    openPop(a, `<div class="wgbx-pop-t">Where this goes</div><div class="wgbx-linkpop"><input type="text" class="wgbx-minput" placeholder="https://, /page/ or #section" value="${esc(url)}"><label class="wgbx-linkpop-new"><input type="checkbox"${newTab ? ' checked' : ''}> Open in a new tab</label><div class="wgbx-linkpop-b"><button type="button" class="wgbx-btn sm" data-pv="remove">Remove link</button><button type="button" class="wgbx-btn sm pri" data-pv="apply">Apply</button></div></div>`, v => {
      if (v === 'apply') {
        const u = safeUrl(url);
        if (u) a.setAttribute('href', u);
        if (newTab) { a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener'); }
        else { a.removeAttribute('target'); if (a.getAttribute('rel') === 'noopener') a.removeAttribute('rel'); }
      } else if (v === 'remove') {
        a.replaceWith(...a.childNodes);
      }
      done();
    }, 'wgbx-pop-link');
    const inp = $('input[type=text]', pop), nt = $('input[type=checkbox]', pop);
    inp.addEventListener('input', () => { url = inp.value; });
    nt.addEventListener('change', () => { newTab = nt.checked; });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('[data-pv=apply]', pop).click(); } if (e.key === 'Escape') closePop(); });
    setTimeout(() => { inp.focus(); inp.select(); }, 0);
  }
  // Swap a picture inside text you can edit on the page.
  function imagePop(img, ed) {
    let url = img.getAttribute('src') || '';
    let alt = img.getAttribute('alt') || '';
    const done = () => ed.dispatchEvent(new Event('input', { bubbles: true }));
    const set = u => { if (!u) return; img.setAttribute('src', u); img.removeAttribute('srcset'); img.removeAttribute('sizes'); done(); };
    openPop(img, `<div class="wgbx-pop-t">Picture</div><div class="wgbx-linkpop"><button type="button" class="wgbx-btn sm pri" data-pv="media">${svg('upload', 13)} ${window.wp && window.wp.media ? 'Choose from Media' : 'Upload a picture'}</button><input type="text" class="wgbx-minput" placeholder="Or paste a picture address" value="${esc(url.indexOf('data:') === 0 ? '' : url)}"><input type="text" class="wgbx-minput" data-alt placeholder="Describe the picture (alt text)" value="${esc(alt)}"><div class="wgbx-linkpop-b"><button type="button" class="wgbx-btn sm" data-pv="apply">Apply</button></div></div>`, v => {
      if (v === 'media') { pickMedia(false, list => { if (list && list[0]) { if (list[0].alt && !img.getAttribute('alt')) img.setAttribute('alt', list[0].alt); set(list[0].url); } }); return; }
      if (v === 'apply') { img.setAttribute('alt', alt); const u = safeUrl(url); if (u && u !== img.getAttribute('src')) set(u); else done(); }
    }, 'wgbx-pop-link');
    const [u1, a1] = $$('input', pop);
    u1.addEventListener('input', () => { url = u1.value; });
    a1.addEventListener('input', () => { alt = a1.value; });
    $$('input', pop).forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('[data-pv=apply]', pop).click(); } if (e.key === 'Escape') closePop(); }));
  }
  function syncPanelField(id, path, v) {
    if (state.view !== 'settings' || state.sel !== id) return;
    const [k, i, sub] = path.split('.');
    const fw = $(`#wgbx-body .wgbx-field[data-key="${k}"]`); if (!fw) return;
    if (fw._rebuild) { fw._rebuild(); return; }
    if (i !== undefined) { const inp = $(`[data-rep="${i}.${sub}"]`, fw); if (inp && document.activeElement !== inp) inp.value = v; return; }
    const rich = $('.wgbx-rich', fw);
    if (rich) { if (document.activeElement !== rich) rich.innerHTML = v; return; }
    const inp = $('input[type=text], textarea', fw); if (inp && document.activeElement !== inp) inp.value = v;
  }

  // Floating format toolbar for rich inline fields
  let fmtRange = null;
  function hideFmt() { const f = $('#wgbx-fmt'); if (f) { f.style.display = 'none'; f.classList.remove('linking'); } }
  function buildFmt() {
    const f = $('#wgbx-fmt');
    f.innerHTML = `<div class="wgbx-fmt-b"><button type="button" data-fc="bold"><b>B</b></button><button type="button" data-fc="italic"><i>I</i></button><button type="button" data-fc="underline"><u>U</u></button><button type="button" data-fc="strikeThrough"><s>S</s></button><button type="button" data-fc="link">${svg('link', 13)}</button><button type="button" data-fc="unlink" title="Remove link">${svg('x', 12)}</button><button type="button" data-fc="removeFormat" title="Clear formatting">Tx</button></div><div class="wgbx-fmt-l"><input type="text" placeholder="Paste or type a link, press Enter"><button type="button" data-fc="apply">${svg('check', 13)}</button></div>`;
    f.addEventListener('mousedown', e => { if (!e.target.closest('input')) e.preventDefault(); });
    const inp = $('input', f);
    const applyLink = () => { const u = safeUrl(inp.value.trim()); const s = getSelection(); s.removeAllRanges(); if (fmtRange) s.addRange(fmtRange); if (u) document.execCommand('createLink', false, u); f.classList.remove('linking'); hideFmt(); };
    f.addEventListener('click', e => {
      const b = e.target.closest('[data-fc]'); if (!b) return;
      const c = b.dataset.fc;
      if (c === 'link') { fmtRange = getSelection().rangeCount ? getSelection().getRangeAt(0).cloneRange() : null; f.classList.add('linking'); inp.value = ''; setTimeout(() => inp.focus(), 0); return; }
      if (c === 'apply') { applyLink(); return; }
      document.execCommand(c);
    });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); applyLink(); } if (e.key === 'Escape') { f.classList.remove('linking'); hideFmt(); } });
    document.addEventListener('selectionchange', () => {
      if (f.classList.contains('linking')) return;
      const s = getSelection();
      if (!s.rangeCount || s.isCollapsed || state.preview) { hideFmt(); return; }
      const an = s.anchorNode; const host = an && (an.nodeType === 1 ? an : an.parentElement);
      const ed = host && host.closest('[data-fb-rich]');
      if (!ed || !root.contains(ed)) { hideFmt(); return; }
      const r = s.getRangeAt(0).getBoundingClientRect();
      f.style.display = 'block';
      const top = r.top - f.offsetHeight - 10;
      f.style.top = (top < 8 ? r.bottom + 10 : top) + 'px';
      f.style.left = Math.max(310, Math.min(innerWidth - f.offsetWidth - 8, r.left + r.width / 2 - f.offsetWidth / 2)) + 'px';
    });
  }

  // Popovers, modals, toasts
  let pop = null;
  function closePop() { if (pop) { pop.remove(); pop = null; } }
  function openPop(anchor, html, onPick, cls = '') {
    closePop();
    pop = el(`<div class="wgbx wgbx-pop ${cls}">${html}</div>`);
    pop._anchor = anchor;
    app.appendChild(pop);
    const r = anchor.getBoundingClientRect();
    let top = r.bottom + 6, left = r.left;
    if (left + pop.offsetWidth > innerWidth - 8) left = innerWidth - pop.offsetWidth - 8;
    if (top + pop.offsetHeight > innerHeight - 8) top = r.top - pop.offsetHeight - 6;
    pop.style.top = Math.max(8, top) + 'px'; pop.style.left = Math.max(8, left) + 'px';
    pop.addEventListener('click', e => { const b = e.target.closest('[data-pv]'); if (b) { const v = b.dataset.pv; closePop(); onPick(v); } });
  }
  function modal(title, bodyHtml, actions = [], opts = {}) {
    const m = el(`<div class="wgbx wgbx-modal-w"><div class="wgbx-modal${opts.wide ? ' wide' : ''}" role="dialog" aria-label="${esc(title)}"><div class="wgbx-modal-h"><h3>${esc(title)}</h3><button type="button" data-mx="1" title="Close">${svg('x')}</button></div><div class="wgbx-modal-b">${bodyHtml}</div>${actions.length ? `<div class="wgbx-modal-f">${actions.map((a, i) => `<button type="button" class="wgbx-btn${a.primary ? ' pri' : ''}${a.danger ? ' danger' : ''}" data-mi="${i}">${esc(a.label)}</button>`).join('')}</div>` : ''}</div></div>`);
    app.appendChild(m);
    const close = () => m.remove();
    m.addEventListener('click', async e => {
      if (e.target === m || e.target.closest('[data-mx]')) { close(); return; }
      const b = e.target.closest('[data-mi]');
      if (b) { const a = actions[+b.dataset.mi]; const r = a.fn ? await a.fn(m) : undefined; if (r !== false) close(); }
    });
    m.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } if (e.key === 'Enter' && e.target.tagName === 'INPUT') { const p = $('.wgbx-btn.pri', m); if (p) p.click(); } });
    return { el: m, close };
  }
  function toast(msg, o = {}) {
    const t = el(`<div class="wgbx-toast ${o.type || ''}"><span>${esc(msg)}</span>${o.action ? `<button type="button">${esc(o.action.label)}</button>` : ''}</div>`);
    $('#wgbx-toasts').appendChild(t);
    if (o.action) $('button', t).addEventListener('click', () => { o.action.fn(); t.remove(); });
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, o.ms || 2800);
  }

  function proModal(type) {
    const t = PRO_TEASERS.find(x => x.type === type);
    modal('Webgrade Pro', `<div class="wgbx-pro"><p class="wgbx-mnote">${t ? `<b>${esc(t.label)}</b> is part of Webgrade Pro.` : 'Webgrade Pro adds more modules and support to the free builder.'} The free version keeps working exactly as it does now. Pro sits on top of it as a separate add-on.</p><ul class="wgbx-pro-list"><li>${svg('check', 14)} Slider & Carousel, Contact Form, Tabs, Before & After, Image Hotspots, Flip Box, Progress Bars, Animated Heading, Pricing Table and Countdown, with more added in updates</li><li>${svg('check', 14)} A ready-made pricing section in the block library</li><li>${svg('check', 14)} Updates straight from your dashboard</li><li>${svg('check', 14)} Priority email support from the Webgrade team</li></ul><a class="wgbx-btn pri" href="${esc(proLink(type ? 'tile-' + type : 'menu'))}" target="_blank" rel="noopener">${svg('star', 14)} See Pro plans at webgrade.co.uk</a></div>`);
  }
  function templatesModal() {
    const keys = CFG.isTemplate ? [CFG.templateType === 'footer' ? 'footer' : 'header', 'landing'] : Object.keys(TEMPLATES);
    const m = modal('Start from a template', `<div class="wgbx-tpls">${keys.map(k => `<div class="wgbx-tpl" data-tpl="${k}"><div class="wgbx-tpl-prev"><div class="wgbx-block-scale wgb-layout">${renderRows(templateRows(k), false)}</div></div><div class="wgbx-tpl-i"><b>${esc(TEMPLATES[k].name)}</b><span>${esc(TEMPLATES[k].desc)}</span><div class="wgbx-tpl-a"><button type="button" class="wgbx-btn pri sm" data-use="replace">Use template</button>${state.rows.length ? '<button type="button" class="wgbx-btn sm" data-use="append">Append</button>' : ''}</div></div></div>`).join('')}</div>`, [], { wide: true });
    const allRows = keys.flatMap(templateRows);
    blockCss.textContent = buildCss(allRows, false);
    // re-render previews with ids that match the CSS built above
    let off = 0;
    $$('.wgbx-tpl', m.el).forEach(card => { const k = card.dataset.tpl; const n = TEMPLATES[k].blocks.length; const rows = allRows.slice(off, off + n); off += n; $('.wgbx-block-scale', card).innerHTML = renderRows(rows, false); });
    requestAnimationFrame(() => $$('.wgbx-tpl-prev', m.el).forEach(p => { p.firstElementChild.style.transform = `scale(${p.clientWidth / 1200})`; }));
    m.el.addEventListener('click', e => {
      const b = e.target.closest('[data-use]'); if (!b) return;
      const k = b.closest('[data-tpl]').dataset.tpl;
      const rows = templateRows(k);
      state.sel = null;
      if (b.dataset.use === 'replace') { state.rows = rows; commit(); renderCanvas(); select(null); window.scrollTo({ top: 0, behavior: 'smooth' }); }
      else insertRows(rows);
      if (k === 'landing_hf' && state.layout !== 'canvas' && !CFG.isTemplate) toast('Tip: switch this page to the Canvas layout so the theme header doesn’t double up.', { ms: 6000, action: { label: 'Page layout', fn: pageModal } });
      m.close();
    });
  }
  function revisionsModal() {
    const revs = CFG.revisions || [];
    const m = modal('Revisions', revs.length ? `<p class="wgbx-mnote">The last ${revs.length} saved version${revs.length > 1 ? 's' : ''} of this page. Restoring loads it into the editor. Nothing is overwritten until you save.</p><div class="wgbx-revs">${revs.map((r, i) => `<div class="wgbx-rev"><div><b>${new Date(r.t * 1000).toLocaleString()}</b><span>${esc(r.user || '')} · ${((r.data && r.data.rows) || []).length} rows</span></div><button type="button" class="wgbx-btn sm" data-rev="${i}">Restore</button></div>`).join('')}</div>` : '<p class="wgbx-mnote">No revisions yet. Each time you save, the previous version is kept here (up to ten).</p>');
    m.el.addEventListener('click', e => { const b = e.target.closest('[data-rev]'); if (!b) return; const r = revs[+b.dataset.rev]; state.rows = normalize(clone(r.data.rows || [])); state.sel = null; commit(); renderCanvas(); renderPanel(); m.close(); toast('Revision loaded. Save to keep it.'); });
  }
  function pageModal() {
    if (CFG.isTemplate) { toast('Headers and footers don’t have a page layout'); return; }
    // Options the theme offers for this page (which header and footer, top bar, title…), saved with the page.
    const opts = Array.isArray(CFG.pageOptions) ? CFG.pageOptions : [];
    const optsHtml = opts.length ? `<div class="wgbx-page-h">This page</div><p class="wgbx-mnote">Which header and footer this page shows, and the other page options from your theme. A Canvas (blank page) layout shows no header or footer, whatever you pick here.</p><div class="wgbx-page-opts">${opts.map(o => `<label>${esc(o.label)}<select class="wgbx-minput" data-popt="${esc(o.key)}">${(o.choices || []).map(c => `<option value="${esc(c[0])}"${String(state.pageOpts[o.key] || '') === String(c[0]) ? ' selected' : ''}>${esc(c[1])}</option>`).join('')}</select></label>`).join('')}</div>` : '';
    const m = modal(opts.length ? 'Page settings' : 'Page layout', `<p class="wgbx-mnote">Choose how much of the page Webgrade controls. It works the same way with classic and block themes.</p><div class="wgbx-layout-opts">${Object.keys(LAYOUT_OPTS).map(k => `<label class="wgbx-lopt"><input type="radio" name="wgbx-layout" value="${k}"${state.layout === k ? ' checked' : ''}><span class="wgbx-lopt-ic wgbx-lo-${k}"><i></i><i></i><i></i></span><span><b>${esc(LAYOUT_OPTS[k][0])}</b><em>${esc(LAYOUT_OPTS[k][1])}</em></span></label>`).join('')}</div>${!DEMO && (CFG.headerEditUrl || CFG.footerEditUrl) ? `<div class="wgbx-hf-links">${CFG.headerEditUrl ? `<a href="${esc(CFG.headerEditUrl)}" target="_blank" rel="noopener">${svg('pencil', 13)} Edit site header</a>` : ''}${CFG.footerEditUrl ? `<a href="${esc(CFG.footerEditUrl)}" target="_blank" rel="noopener">${svg('pencil', 13)} Edit site footer</a>` : ''}</div>` : ''}${optsHtml}`, [
      { label: 'Cancel' },
      { label: DEMO ? 'Apply' : 'Apply & save', primary: true, fn: mm => {
        const v = ($('input:checked', mm) || {}).value || 'theme';
        state.layout = v;
        $$('[data-popt]', mm).forEach(s => { state.pageOpts[s.dataset.popt] = s.value; });
        if (DEMO) { applyDemoLayout(); updateSaveUi(); toast('Layout: ' + LAYOUT_OPTS[v][0]); } else save();
      } }
    ]);
    return m;
  }
  function applyDemoLayout() {
    if (!DEMO) return;
    const h = document.documentElement;
    ['theme', 'full', 'canvas', 'canvas_hf'].forEach(k => h.classList.remove('demo-layout-' + k));
    h.classList.add('demo-layout-' + state.layout);
    setTimeout(reposition, 50);
  }
  function shortcutsModal() {
    const rows = [['Ctrl/⌘ S', 'Save'], ['Ctrl/⌘ Z', 'Undo'], ['Ctrl/⌘ Shift Z · Ctrl Y', 'Redo'], ['Ctrl/⌘ D', 'Duplicate selected'], ['Ctrl/⌘ C / V', 'Copy / paste element (works across pages)'], ['Delete', 'Delete selected'], ['Ctrl/⌘ P', 'Toggle preview'], ['Esc', 'Deselect · close · stop editing text'], ['↑ ↓ in number fields', 'Nudge by 1 (Shift: 10)'], ['Shift Enter in headings', 'Line break']];
    modal('Keyboard shortcuts', `<div class="wgbx-keys">${rows.map(([k, d]) => `<div><kbd>${k}</kbd><span>${d}</span></div>`).join('')}</div>`);
  }
  function importJson() {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
    inp.onchange = () => {
      const file = inp.files[0]; if (!file) return;
      const r = new FileReader();
      r.onload = () => {
        let rows;
        try { const j = JSON.parse(r.result); rows = Array.isArray(j) ? j : (j.rows || (j.data && j.data.rows)); if (!Array.isArray(rows)) throw new Error('no rows'); }
        catch (e) { toast('That file isn’t a Webgrade export', { type: 'err' }); return; }
        rows = clone(rows).map(reId);
        modal('Import layout', `<p class="wgbx-mnote">Found ${rows.length} row${rows.length === 1 ? '' : 's'} in <b>${esc(file.name)}</b>.</p>`, [
          { label: 'Append to page', fn: () => insertRows(rows) },
          { label: 'Replace page', primary: true, fn: () => { state.rows = rows; state.sel = null; commit(); renderCanvas(); renderPanel(); } }
        ]);
      };
      r.readAsText(file);
    };
    inp.click();
  }
  function exportJson() {
    if (DEMO) {
      const json = JSON.stringify({ webgrade: 1, title: CFG.title, rows: state.rows }, null, 2);
      const m = modal('Export layout', `<p class="wgbx-mnote">Copy this JSON and import it on any Webgrade site (menu → Import layout). In WordPress, this button downloads a .json file instead.</p><textarea class="wgbx-minput wgbx-export" rows="12" readonly spellcheck="false"></textarea>`, [
        { label: 'Close' },
        { label: 'Copy JSON', primary: true, fn: async () => { try { await navigator.clipboard.writeText(json); toast('Layout copied to clipboard'); } catch (e) { $('textarea', m.el).select(); toast('Select the text and press Ctrl/⌘ C', { type: 'warn' }); return false; } } }
      ]);
      $('textarea', m.el).value = json;
      return;
    }
    const blob = new Blob([JSON.stringify({ webgrade: 1, title: CFG.title, rows: state.rows }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'wgb-' + String(CFG.title || 'layout').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  // Editor colours: light, dark, or follow the operating system. Only the builder's own panels change, never the website.
  const THEMES = [['light', 'sun', 'Light'], ['dark', 'moon', 'Dark'], ['auto', 'contrast', 'Match my system']];
  const darkQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function applyTheme(t) {
    if (!THEMES.some(x => x[0] === t)) t = 'light';
    state.uiTheme = t;
    const dark = t === 'dark' || (t === 'auto' && darkQuery && darkQuery.matches);
    document.documentElement.classList.toggle('wgbx-theme-dark', !!dark);
    const b = app && $('[data-ui="theme"]', app);
    if (b) { b.innerHTML = svg(dark ? 'moon' : 'sun'); b.title = 'Editor colours: ' + THEMES.find(x => x[0] === t)[2]; }
  }
  function setTheme(t) { store.set('wgb-ui-theme', t); applyTheme(t); }
  if (darkQuery && darkQuery.addEventListener) darkQuery.addEventListener('change', () => { if (state.uiTheme === 'auto') applyTheme('auto'); });
  function themePop(anchor) {
    openPop(anchor, '<div class="wgbx-pop-t">Editor colours</div><div class="wgbx-pop-note">Changes the builder only, not your website.</div>' + THEMES.map(([k, ic, l]) => `<button type="button" class="wgbx-theme-opt${state.uiTheme === k ? ' on' : ''}" data-pv="${k}">${svg(ic, 15)}<span>${l}</span></button>`).join(''), setTheme);
  }

  // Make a draft copy of this page (layout, settings and all) and open it in the builder.
  function duplicatePage() {
    const go = () => { allowLeave = true; location.href = CFG.duplicateUrl; };
    if (!isDirty()) { go(); return; }
    modal('Duplicate this page', '<p class="wgbx-mnote">You have changes that aren’t saved yet. Save them first so the copy includes them?</p>', [
      { label: 'Cancel' },
      { label: 'Copy last saved version', fn: go },
      { label: 'Save and duplicate', primary: true, fn: async () => { await save(); if (!isDirty()) go(); } }
    ]);
  }
  function menuPop(anchor) {
    const items = [['tpl', 'file', 'Templates'], ['page', 'page', 'Page settings'], ['rev', 'history', 'Revisions'], ['imp', 'upload', 'Import layout (JSON)'], ['exp', 'download', 'Export layout (JSON)'], ['keys', 'command', 'Keyboard shortcuts'], ['clear', 'trash', 'Clear page']];
    if (CFG.duplicateUrl && !DEMO) items.splice(2, 0, ['dup', 'copy', 'Duplicate this page']);
    if (!CFG.pro) items.push(['pro', 'star', 'Get Webgrade Pro']);
    if (DEMO) items.push(['reset', 'undo', 'Reset demo']);
    openPop(anchor, items.map(([k, ic, l]) => `<button type="button" class="wgbx-mi${k === 'clear' ? ' danger' : ''}" data-pv="${k}">${svg(ic, 14)}<span>${l}</span></button>`).join(''), k => {
      if (k === 'dup') duplicatePage();
      if (k === 'tpl') templatesModal();
      if (k === 'page') pageModal();
      if (k === 'rev') revisionsModal();
      if (k === 'imp') importJson();
      if (k === 'exp') exportJson();
      if (k === 'keys') shortcutsModal();
      if (k === 'clear') modal('Clear the page?', '<p class="wgbx-mnote">Every row on this page will be removed. You can still undo, and nothing is saved until you click Save.</p>', [{ label: 'Cancel' }, { label: 'Clear page', danger: true, fn: () => { state.rows = []; state.sel = null; commit(); renderCanvas(); renderPanel(); } }]);
      if (k === 'pro') proModal();
      if (k === 'reset') { ['wgb-demo-data', 'wgb-demo-revs', 'wgb-demo-library', draftKey].forEach(store.del); allowLeave = true; location.reload(); }
    }, 'wgbx-menu');
  }

  // Chrome state
  function updateUndoUi() {
    if (!app) return;
    const u = $('[data-ui="undo"]', app), r = $('[data-ui="redo"]', app);
    if (u) u.disabled = hi <= 0;
    if (r) r.disabled = hi >= hist.length - 1;
  }
  function updateSaveUi() {
    if (!app) return;
    const b = $('[data-ui="save"]', app);
    const d = isDirty();
    b.classList.toggle('dirty', d); b.classList.toggle('busy', state.saving);
    $('span', b).textContent = state.saving ? 'Saving…' : d ? 'Save' : 'Saved';
  }
  let allowLeave = false;
  function exitBuilder() {
    const go = () => { allowLeave = true; if (DEMO) { togglePreview(true); toast('In WordPress, Exit takes you back to the published page.'); } else location.href = CFG.exitUrl || location.href.replace(/[?&]webgrade-edit=1/, ''); };
    if (!isDirty()) { go(); return; }
    modal('Leave without saving?', '<p class="wgbx-mnote">You have unsaved changes. A local draft is kept in this browser, but it won’t be published.</p>', [
      { label: 'Stay' }, { label: 'Leave anyway', danger: true, fn: go }, { label: 'Save & exit', primary: true, fn: async () => { await save(); if (!isDirty()) go(); } }
    ]);
  }

  function bindChrome() {
    app.addEventListener('click', e => {
      const v = e.target.closest('[data-view]');
      if (v) { state.view = v.dataset.view; state.lastView = state.view; state.sel = null; placeSel(); renderPanel(); return; }
      const d = e.target.closest('[data-dev]');
      if (d) { setDevice(d.dataset.dev); return; }
      const u = e.target.closest('[data-ui]');
      if (!u) return;
      const a = u.dataset.ui;
      if (a === 'undo') undo();
      if (a === 'redo') redo();
      if (a === 'save') save();
      if (a === 'preview') togglePreview();
      if (a === 'menu') menuPop(u);
      if (a === 'page') pageModal();
      if (a === 'theme') themePop(u);
      if (a === 'exit') exitBuilder();
    });
    document.addEventListener('pointerdown', e => { if (pop && !pop.contains(e.target) && !(pop._anchor && pop._anchor.contains(e.target))) closePop(); }, true);
    document.addEventListener('mousemove', e => {
      lastPt = { x: e.clientX, y: e.clientY };
      if (e.target.closest && e.target.closest('#wgbx-overlay')) return;
      if (e.target.closest && e.target.closest('#wgbx-panel')) { if (!e.target.closest('.wgbx-layers')) { hov = { row: null, col: null, mod: null }; placeHover(); } return; }
      setHover(e.target);
    }, { passive: true });
    window.addEventListener('scroll', scheduleReposition, { passive: true, capture: true });
    window.addEventListener('resize', scheduleReposition);
    if (window.ResizeObserver) new ResizeObserver(scheduleReposition).observe(root);
    document.addEventListener('keydown', e => {
      const mod = e.metaKey || e.ctrlKey;
      const k = (e.key || '').toLowerCase();
      const t = e.target;
      // A WordPress dialog (media library) is open: its keys are its own. Esc closes it.
      if (document.body.classList.contains('wgbx-dialog') || document.body.classList.contains('modal-open')) {
        if (k === 'escape' && openFrame) { e.preventDefault(); openFrame.close(); }
        return;
      }
      const typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
      if (mod && k === 's') { e.preventDefault(); save(); return; }
      if (mod && k === 'p') { e.preventDefault(); togglePreview(); return; }
      if (k === 'escape') {
        if (typing && t.isContentEditable) { t.blur(); getSelection().removeAllRanges(); hideFmt(); return; }
        if ($('.wgbx-modal-w', app)) return;
        if (pop) { closePop(); return; }
        if (state.preview) { togglePreview(false); return; }
        if (state.sel) { select(null); return; }
      }
      if (typing) return;
      if (mod && k === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
      else if (mod && (k === 'y' || (k === 'z' && e.shiftKey))) { e.preventDefault(); redo(); }
      else if (mod && k === 'd' && state.sel) { e.preventDefault(); duplicate(state.sel); }
      else if (mod && k === 'c' && state.sel && !String(getSelection())) { e.preventDefault(); copyNode(state.sel); }
      else if (mod && k === 'v') { e.preventDefault(); pasteNode(); }
      else if ((k === 'delete' || k === 'backspace') && state.sel && !state.preview) { e.preventDefault(); del(state.sel); }
    });
    window.addEventListener('beforeunload', e => { if (!allowLeave && isDirty()) { e.preventDefault(); e.returnValue = ''; } });
  }

  // Boot
  function initialRows() {
    if (DEMO) {
      const d = store.get('wgb-demo-data');
      if (d && Array.isArray(d.rows)) { state.layout = d.layout || 'theme'; CFG.layout = state.layout; return d.rows; }
      CFG.revisions = store.get('wgb-demo-revs') || [];
      CFG.library = store.get('wgb-demo-library') || [];
      return templateRows('landing');
    }
    if (CFG.data && Array.isArray(CFG.data.rows)) return CFG.data.rows;
    // A page built with another page builder: rebuild it with Webgrade modules, ready to check and save.
    if (CFG.importData && window.WebgradeImport) {
      try {
        const r = window.WebgradeImport.convert(CFG.importData, Object.assign({ modules: Object.keys(MOD) }, CFG.importCtx || {}));
        Object.keys(r.icons || {}).forEach(k => WebgradeBuilder.registerIcon(k, r.icons[k], true, true));
        if (r.rows.length) { imported = { from: 'old page builder', notes: r.notes || [] }; return r.rows; }
      } catch (e) { console.error(e); }
    }
    if (CFG.initialHtml && CFG.initialHtml.trim()) {
      const r = newRow(); r.cols[0].mods.push(Object.assign(newMod('text'), { s: { html: CFG.initialHtml } }));
      return [r];
    }
    return [];
  }
  let imported = null;
  function boot() {
    if (CFG.data && CFG.data.icons && typeof CFG.data.icons === 'object') Object.keys(CFG.data.icons).forEach(k => { if (typeof CFG.data.icons[k] === 'string') WebgradeBuilder.registerIcon(k, CFG.data.icons[k], true, true); });
    state.rows = normalize(clone(initialRows()));
    if (DEMO) { CFG.revisions = store.get('wgb-demo-revs') || CFG.revisions; CFG.library = store.get('wgb-demo-library') || CFG.library; }
    if (CFG.imported && CFG.importLayout) state.layout = CFG.importLayout;
    savedSnap = CFG.imported ? '' : snap(); // A page rebuilt from another builder starts unsaved.
    mountShell();
    applyTheme(store.get('wgb-ui-theme') || CFG.uiTheme || 'light');
    // On a small screen the canvas is narrower than a desktop, so point people at the Tablet view once.
    if (!DEMO && innerWidth < 1100 && !store.get('wgb-narrow-tip')) {
      store.set('wgb-narrow-tip', 1);
      setTimeout(() => toast('Small screen: the page is shown as it looks on a computer. Switch to Tablet or Mobile view to see what phones and tablets show.', { ms: 9000, action: { label: 'Tablet view', fn: () => setDevice('tablet') } }), 1200);
    }
    bindCanvas(); bindChrome(); buildFmt();
    applyDemoLayout();
    renderCanvas(); renderPanel(); setDevice('desktop');
    resetHistory(); updateSaveUi();
    const dr = store.get(draftKey);
    if (dr && Array.isArray(dr.rows) && JSON.stringify(dr.rows) !== snap() && (!CFG.savedAt || dr.t > CFG.savedAt * 1000)) {
      toast('You left some changes unsaved last time.', { ms: 12000, action: { label: 'Restore draft', fn: () => { state.rows = normalize(dr.rows); commit(); renderCanvas(); renderPanel(); } } });
    }
    if (imported) {
      savedSnap = '';
      updateSaveUi();
      if (CFG.autoSave) {
        save().then(() => { try { parent.postMessage({ wgpbConverted: CFG.postId, ok: !isDirty() }, location.origin); } catch (e) { /* not in a frame */ } });
      } else {
        toast('This page was rebuilt from your ' + imported.from + ' layout. Check it over, then Save to publish it.' + (imported.notes.length ? ' ' + imported.notes.join(' ') : ''), { ms: 16000 });
      }
    } else if (CFG.autoSave) {
      try { parent.postMessage({ wgpbConverted: CFG.postId, ok: true, skipped: true }, location.origin); } catch (e) { /* not in a frame */ }
    }
    if (CFG.imported) {
      if (CFG.autoSave) {
        allowLeave = true;
        setTimeout(() => save().then(ok => { try { parent.postMessage({ wgpb: 'autosaved', ok: !!ok, id: CFG.postId }, location.origin); } catch (e) { /* not in a frame */ } }), 400);
      } else {
        const notes = Array.isArray(CFG.importNotes) ? CFG.importNotes : [];
        setTimeout(() => toast('This page was rebuilt from its old layout. Check it over, then Save to make it live.' + (notes.length ? ' ' + notes.join(' ') : ''), { ms: 14000 }), 900);
      }
    }
    window.Webgrade = { state, find, save, undo, redo, buildCss: rows => buildCss(rows || state.rows, false), renderHtml: rows => renderRows(rows || state.rows, false), select, setDevice, togglePreview, refresh: () => { commit(); renderCanvas(); renderPanel(); }, version: '1.4.6' };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
