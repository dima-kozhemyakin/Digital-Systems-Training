/* When Gate Lab is shown inside the main site, the frame grows to fit the whole page,
   so there is only one scroll bar: the main page's, like on the other tabs. */
{
  const inFrame = window.parent !== window;
  if (inFrame) {
    document.documentElement.classList.add('embedded');
    let lastH = 0;
    const send = () => {
      const h = Math.ceil(document.documentElement.getBoundingClientRect().height);
      if (h !== lastH) {
        lastH = h;
        window.parent.postMessage({ gatelabHeight: h }, '*');
      }
    };
    new ResizeObserver(send).observe(document.documentElement);
    window.addEventListener('load', send);
    // the main page tells us its window height, so the editor windows keep a screen-sized height
    window.addEventListener('message', (e) => {
      if (e.data && e.data.siteVh)
        document.documentElement.style.setProperty('--vh', e.data.siteVh + 'px');
    });
  }
  // scroll to the top of Gate Lab (used after switching direction)
  window.gatelabScrollTop = () => {
    if (inFrame) window.parent.postMessage({ gatelabScrollTop: true }, '*');
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };
}
