/*! Webgrade UI | saving feedback on Webgrade admin screens | https://webgrade.co.uk */
(function () {
	var T = window.webgradeUiText || { saving: 'Saving…', check: 'Please check the highlighted box.' };
	var busy = false;
	function toast(text, bad) {
		var t = document.createElement('div');
		t.className = 'wgui-toast' + (bad ? ' is-bad' : '');
		t.setAttribute('role', bad ? 'alert' : 'status');
		t.innerHTML = '<span class="wgui-toast-ic" aria-hidden="true">' + (bad ? '!' : '&#10003;') + '</span>';
		t.appendChild(document.createTextNode(text));
		document.body.appendChild(t);
		requestAnimationFrame(function () { t.classList.add('is-in'); });
		setTimeout(function () { t.classList.remove('is-in'); setTimeout(function () { t.remove(); }, 400); }, bad ? 6000 : 3800);
	}
	window.webgradeToast = toast;
	document.addEventListener('submit', function (e) {
		var f = e.target;
		if (!f || (f.method || '').toLowerCase() !== 'post' || e.defaultPrevented) { return; }
		if (busy) { e.preventDefault(); return; }
		busy = true;
		var b = e.submitter || f.querySelector('[type=submit]');
		if (b) {
			b.classList.add('wgui-busy');
			b.setAttribute('aria-busy', 'true');
			if (b.tagName === 'INPUT') {
				b.dataset.wguiLabel = b.value;
				b.value = T.saving;
			} else {
				b.dataset.wguiLabel = b.innerHTML;
				b.innerHTML = '<span class="wgui-spin" aria-hidden="true"></span>';
				b.appendChild(document.createTextNode(T.saving));
			}
		}
	});
	// Coming back with the browser's Back button: buttons are usable again.
	window.addEventListener('pageshow', function () {
		busy = false;
		document.querySelectorAll('.wgui-busy').forEach(function (b) {
			b.classList.remove('wgui-busy');
			b.removeAttribute('aria-busy');
			if (b.dataset.wguiLabel !== undefined) {
				if (b.tagName === 'INPUT') { b.value = b.dataset.wguiLabel; } else { b.innerHTML = b.dataset.wguiLabel; }
			}
		});
	});
	// A box the browser won't accept, out of sight: say so instead of doing nothing.
	var told = 0;
	document.addEventListener('invalid', function (e) {
		if (Date.now() - told < 1500) { return; }
		told = Date.now();
		setTimeout(function () { if (!e.target.offsetParent || document.activeElement !== e.target) { toast(T.check, true); } }, 120);
	}, true);
	// After a save: the message as a toast too, so it can't be missed.
	function savedToast() {
		var n = document.querySelector('#wpbody-content .notice-success, #wpbody-content .updated');
		if (n && n.textContent.trim()) { toast(n.textContent.replace(/Dismiss this notice\.?/, '').trim()); }
	}
	if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', savedToast); } else { savedToast(); }
})();
