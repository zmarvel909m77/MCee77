(function () {
  var ua = navigator.userAgent || '';
  var tg = window.Telegram && window.Telegram.WebApp;
  var platform = (tg && tg.platform) || '';
  var isAndroid = platform === 'android' || /Android/i.test(ua);
  if (!isAndroid) return;
  document.documentElement.classList.add('mc-android');
  function syncViewport() {
    var height = (tg && (tg.viewportStableHeight || tg.viewportHeight)) || window.innerHeight;
    if (height && Number.isFinite(Number(height))) {
      document.documentElement.style.setProperty('--mc-viewport-height', Number(height) + 'px');
    }
    var safeTop = tg && tg.contentSafeAreaInset && tg.contentSafeAreaInset.top;
    if (Number.isFinite(Number(safeTop)) && Number(safeTop) > 0) {
      document.documentElement.style.setProperty('--mc-content-safe-top', Number(safeTop) + 'px');
    }
  }
  syncViewport();
  if (tg && typeof tg.onEvent === 'function') {
    try { tg.onEvent('viewportChanged', syncViewport); } catch (_) {}
  }
  window.addEventListener('resize', syncViewport, { passive: true });
})();
