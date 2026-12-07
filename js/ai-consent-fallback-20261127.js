(function () {
  'use strict';
  var key = 'ai_cookies';
  var choice;
  try { choice = localStorage.getItem(key); } catch (_) { choice = null; }
  var decided = choice === 'accepted' || choice === 'rejected' || choice === 'declined';
  var existing = document.getElementById('cookieBanner');

  function save(accepted) {
    try { localStorage.setItem(key, accepted ? 'accepted' : 'rejected'); } catch (_) {}
    window['ga-disable-G-B5627RD3TF'] = !accepted;
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        analytics_storage: accepted ? 'granted' : 'denied',
        ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'
      });
    }
  }

  if (existing) {
    var accept = document.getElementById('cookieAccept');
    var decline = document.getElementById('cookieDecline');
    if (!accept || !decline) return;
    accept.style.minHeight = '44px';
    decline.style.minHeight = '44px';
    if (decided) existing.style.display = 'none';
    accept.addEventListener('click', function () { save(true); existing.style.display = 'none'; });
    decline.addEventListener('click', function () { save(false); existing.style.display = 'none'; });
    return;
  }
  if (decided) return;

  var messages = {
    fr: ['Ce site utilise des cookies pour mesurer son audience. Vous pouvez accepter ou refuser.', 'Politique de confidentialité', 'Accepter', 'Refuser'],
    en: ['This site uses cookies to measure its audience. You can accept or decline.', 'Privacy policy', 'Accept', 'Decline'],
    de: ['Diese Website verwendet Cookies zur Reichweitenmessung. Sie können zustimmen oder ablehnen.', 'Datenschutz', 'Akzeptieren', 'Ablehnen'],
    es: ['Este sitio utiliza cookies para medir su audiencia. Puede aceptarlas o rechazarlas.', 'Política de privacidad', 'Aceptar', 'Rechazar'],
    it: ['Questo sito usa cookie per misurarne il pubblico. Puoi accettare o rifiutare.', 'Informativa sulla privacy', 'Accetta', 'Rifiuta'],
    nl: ['Deze site gebruikt cookies om het bereik te meten. U kunt deze accepteren of weigeren.', 'Privacybeleid', 'Accepteren', 'Weigeren']
  };
  var lang = (document.documentElement.lang || 'fr').toLowerCase().split('-')[0];
  var text = messages[lang] || messages.fr;
  var bar = document.createElement('section');
  var observer = null;
  bar.id = 'ai-consent-bar';
  bar.setAttribute('aria-label', text[1]);
  bar.style.cssText = 'position:relative;z-index:1100;box-sizing:border-box;background:#101629;color:#fff;border-bottom:1px solid #7c3aed;padding:14px 16px;font:16px/1.5 Arial,sans-serif';
  var inner = document.createElement('div');
  inner.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:12px;max-width:1200px;margin:auto';
  var description = document.createElement('p');
  description.style.cssText = 'flex:1 1 280px;margin:0;color:#fff';
  description.appendChild(document.createTextNode(text[0] + ' '));
  var privacy = document.createElement('a');
  privacy.href = '/confidentialite';
  privacy.textContent = text[1];
  privacy.style.cssText = 'color:#e9d5ff;text-decoration:underline';
  description.appendChild(privacy);
  function button(label, accepted) {
    var element = document.createElement('button');
    element.type = 'button';
    element.textContent = label;
    element.style.cssText = 'min-height:44px;min-width:112px;padding:10px 18px;border:2px solid #fff;border-radius:8px;font:inherit;font-weight:600;cursor:pointer;color:#fff;background:' + (accepted ? '#6d28d9' : '#202030');
    element.addEventListener('click', function () {
      save(accepted);
      bar.remove();
      window.removeEventListener('load', positionBar);
      window.removeEventListener('resize', positionBar);
      if (observer) observer.disconnect();
    });
    return element;
  }
  inner.appendChild(description);
  inner.appendChild(button(text[2], true));
  inner.appendChild(button(text[3], false));
  bar.appendChild(inner);
  document.body.insertBefore(bar, document.body.firstChild);
  var headers = Array.prototype.slice.call(document.querySelectorAll('header, nav'));
  function positionBar() {
    var offset = 0;
    headers.forEach(function (element) {
      var rect = element.getBoundingClientRect();
      if (getComputedStyle(element).position === 'fixed' && rect.top <= 1 && rect.bottom > 0 && rect.bottom <= 200) offset = Math.max(offset, rect.bottom);
    });
    bar.style.marginTop = Math.ceil(offset) + 'px';
  }
  positionBar();
  window.addEventListener('load', positionBar, { once: true });
  window.addEventListener('resize', positionBar);
  if (typeof ResizeObserver === 'function') {
    observer = new ResizeObserver(positionBar);
    headers.forEach(function (element) { observer.observe(element); });
  }
})();
