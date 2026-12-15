/*! Webgrade Page Builder | "Edit with Webgrade" button in the block editor | https://webgrade.co.uk */
(function () {
  'use strict';
  var cfg = window.WebgradeAdmin;
  if (!cfg || !window.wp || !wp.data || !wp.domReady) return;

  function go(e) {
    e.preventDefault();
    var sel = wp.data.select('core/editor');
    var dispatch = wp.data.dispatch('core/editor');
    if (!sel || !dispatch) { location.href = cfg.editUrl; return; }
    if (sel.isEditedPostNew() || sel.isEditedPostDirty()) {
      if (!sel.getEditedPostAttribute('title')) dispatch.editPost({ title: 'Untitled Webgrade page' });
      Promise.resolve(dispatch.savePost()).then(function () { location.href = cfg.editUrl; });
    } else {
      location.href = cfg.editUrl;
    }
  }

  function inject() {
    if (document.querySelector('.wgb-gb-btn')) return;
    var bar = document.querySelector('.editor-header__toolbar, .edit-post-header-toolbar, .edit-post-header__toolbar');
    if (!bar) return;
    var a = document.createElement('a');
    a.href = cfg.editUrl;
    a.className = 'components-button is-primary wgb-gb-btn';
    a.style.cssText = 'margin-left:10px;height:32px;background:#7c5cff;border-color:#7c5cff';
    a.textContent = cfg.label;
    a.addEventListener('click', go);
    bar.appendChild(a);
  }

  wp.domReady(function () {
    inject();
    wp.data.subscribe(inject);
  });
})();
