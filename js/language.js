/* Language switch (Русский / English / עברית); the choice is remembered in localStorage */
(function () {
  var I = makeI18n(document, {
    mode: 'sub',
    test: /[А-Яа-яЁё]/,
    dicts: SITE_TRANSLATIONS,
    skip: 'script,style,#gatelabFrame,#langSel',
  });
  var sel = document.getElementById('langSel');
  function apply(l) {
    I.set(l);
    var h = document.documentElement;
    h.lang = l;
    h.dir = l === 'he' ? 'rtl' : 'ltr';
    sel.value = l;
    try {
      localStorage.setItem('site.lang', l);
    } catch (e) {}
    var f = document.getElementById('gatelabFrame');
    if (f && f.contentWindow) f.contentWindow.postMessage({ siteLang: l === 'ru' ? 'en' : l }, '*');
  }
  var l0 = 'ru';
  try {
    l0 = localStorage.getItem('site.lang') || 'ru';
  } catch (e) {}
  sel.onchange = function () {
    apply(sel.value);
  };
  var f = document.getElementById('gatelabFrame');
  if (f)
    f.addEventListener('load', function () {
      f.contentWindow.postMessage({ siteLang: I.get() === 'he' ? 'he' : 'en' }, '*');
    });
  apply(l0);
})();
