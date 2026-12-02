/* Loads Gate Lab into its frame the first time the "05 · Gate Lab" tab is opened.
   The frame is as tall as Gate Lab's page, so only the main page scrolls. */
(function () {
  var frame = document.getElementById('gatelabFrame');
  document.querySelector('[data-tab="gatelab"]').addEventListener('click', function () {
    if (frame.dataset.loaded) return;
    frame.dataset.loaded = '1';
    frame.src = 'gatelab/index.html';
  });
  function sendVh() {
    if (frame.contentWindow) frame.contentWindow.postMessage({ siteVh: window.innerHeight }, '*');
  }
  frame.addEventListener('load', sendVh);
  window.addEventListener('resize', sendVh);
  window.addEventListener('message', function (e) {
    if (e.source !== frame.contentWindow || !e.data) return;
    if (e.data.gatelabHeight) frame.style.height = e.data.gatelabHeight + 'px';
    if (e.data.gatelabScrollTop) frame.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
})();
