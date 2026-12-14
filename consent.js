(() => {
  const KEY = 'skinhaven_consent';
  const apply = granted => {
    if (typeof gtag !== 'function') return;
    gtag('consent', 'update', { analytics_storage: granted ? 'granted' : 'denied', ad_storage: granted ? 'granted' : 'denied', ad_user_data: granted ? 'granted' : 'denied', ad_personalization: granted ? 'granted' : 'denied' });
  };
  const saved = localStorage.getItem(KEY);
  if (saved === 'accepted') apply(true);
  if (saved) return;
  document.addEventListener('DOMContentLoaded', () => {
    const banner = document.createElement('div');
    banner.className = 'cookie-consent';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-label', 'Cookie consent');
    banner.innerHTML = '<p>We use cookies to improve your experience and understand site usage. Read our <a href="/privacy-policy">Privacy Policy</a> and <a href="/terms-and-conditions">Terms &amp; Conditions</a>.</p><div class="cookie-consent-actions"><button type="button" id="cookie-decline">Decline</button><button type="button" id="cookie-accept">Accept</button></div>';
    document.body.append(banner);
    document.getElementById('cookie-accept').addEventListener('click', () => { localStorage.setItem(KEY, 'accepted'); apply(true); banner.remove(); });
    document.getElementById('cookie-decline').addEventListener('click', () => { localStorage.setItem(KEY, 'declined'); banner.remove(); });
  });
})();
